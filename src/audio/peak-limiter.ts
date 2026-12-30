declare const sampleRate: number;

declare abstract class AudioWorkletProcessor {
  abstract process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>,
  ): boolean;
}

declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void;

const LOOKAHEAD_SECONDS = 0.005;
const ATTACK_SECONDS = 0.0007;

class PeakLimiter extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "enabled", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "a-rate" },
      { name: "ceiling", defaultValue: -1, minValue: -60, maxValue: 0, automationRate: "k-rate" },
      { name: "release", defaultValue: 100, minValue: 1, maxValue: 5000, automationRate: "k-rate" },
    ];
  }

  readonly #lookahead = Math.ceil(LOOKAHEAD_SECONDS * sampleRate);
  readonly #delayLength = this.#lookahead + 1;
  readonly #leftDelay = new Float32Array(this.#delayLength);
  readonly #rightDelay = new Float32Array(this.#delayLength);
  readonly #peakFrames = new Float64Array(this.#delayLength + 1);
  readonly #peaks = new Float32Array(this.#delayLength + 1);
  readonly #attack = Math.exp(-1 / (ATTACK_SECONDS * sampleRate));
  #frame = 0;
  #head = 0;
  #tail = 0;
  #gain = 1;

  process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>,
  ): boolean {
    const leftIn = inputs[0]?.[0];
    const rightIn = inputs[0]?.[1] ?? leftIn;
    const leftOut = outputs[0]?.[0];
    const rightOut = outputs[0]?.[1];
    if (!leftOut || !rightOut) return true;

    const enabled = parameters.enabled;
    const ceiling = 10 ** (parameters.ceiling[0] / 20);
    const releaseSeconds = parameters.release[0] / 1000;
    const release = Math.exp(-1 / (releaseSeconds * sampleRate));

    for (let index = 0; index < leftOut.length; index += 1) {
      const left = leftIn?.[index] ?? 0;
      const right = rightIn?.[index] ?? 0;
      const write = this.#frame % this.#delayLength;
      const read = (write + 1) % this.#delayLength;
      this.#leftDelay[write] = left;
      this.#rightDelay[write] = right;

      const delayedLeft = this.#leftDelay[read];
      const delayedRight = this.#rightDelay[read];
      const windowPeak = this.#windowPeak(Math.max(Math.abs(left), Math.abs(right)));
      const target = windowPeak > ceiling ? ceiling / windowPeak : 1;
      const coefficient = target < this.#gain ? this.#attack : release;
      this.#gain = target + (this.#gain - target) * coefficient;

      // Enforce the sample ceiling even when attack smoothing has not reached the target.
      const delayedPeak = Math.max(Math.abs(delayedLeft), Math.abs(delayedRight));
      if (delayedPeak * this.#gain > ceiling) this.#gain = ceiling / delayedPeak;

      const wet = enabled.length === 1 ? enabled[0] : enabled[index];
      leftOut[index] = left * (1 - wet) + delayedLeft * this.#gain * wet;
      rightOut[index] = right * (1 - wet) + delayedRight * this.#gain * wet;
      this.#frame += 1;
    }
    return true;
  }

  #windowPeak(peak: number): number {
    const capacity = this.#peaks.length;
    const oldestFrame = this.#frame - this.#lookahead;
    // Keep peaks in descending order so the head is the maximum of the lookahead window.
    while (this.#head !== this.#tail && this.#peakFrames[this.#head] < oldestFrame) {
      this.#head = (this.#head + 1) % capacity;
    }
    while (this.#head !== this.#tail) {
      const last = (this.#tail + capacity - 1) % capacity;
      if (this.#peaks[last] > peak) break;
      this.#tail = last;
    }
    this.#peaks[this.#tail] = peak;
    this.#peakFrames[this.#tail] = this.#frame;
    this.#tail = (this.#tail + 1) % capacity;
    return this.#peaks[this.#head];
  }
}

registerProcessor("peak-limiter", PeakLimiter);

export {};
