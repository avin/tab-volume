import { BAND_FREQUENCIES, type Profile } from "../profile";

const PARAMETER_RAMP_SECONDS = 0.012;

function amplitude(decibels: number): number {
  return 10 ** (decibels / 20);
}

function ramp(parameter: AudioParam, next: number, time: number): void {
  parameter.cancelAndHoldAtTime(time);
  parameter.linearRampToValueAtTime(next, time + PARAMETER_RAMP_SECONDS);
}

function workletParameter(node: AudioWorkletNode, name: string): AudioParam {
  const parameter = node.parameters.get(name);
  if (!parameter) throw new Error(`Missing peak limiter parameter: ${name}`);
  return parameter;
}

export class AudioChain {
  readonly #source: AudioNode;
  readonly #stereo: GainNode;
  readonly #mono: GainNode;
  readonly #bands: { node: BiquadFilterNode; index: number }[];
  readonly #compressor: DynamicsCompressorNode;
  readonly #compressorDry: GainNode;
  readonly #compressorWet: GainNode;
  readonly #volume: GainNode;
  readonly #limiter: AudioWorkletNode;
  readonly #limiterEnabled: AudioParam;
  readonly #limiterCeiling: AudioParam;
  readonly #limiterRelease: AudioParam;
  #profile: Profile;

  constructor(context: AudioContext, source: AudioNode, profile: Profile) {
    const compressor = profile.compressor;
    this.#source = source;
    this.#profile = profile;
    this.#stereo = new GainNode(context, { gain: Number(!profile.mono) });
    this.#mono = new GainNode(context, {
      gain: Number(profile.mono),
      channelCount: 1,
      channelCountMode: "explicit",
    });

    this.#bands = BAND_FREQUENCIES.flatMap((frequency, index) => {
      if (frequency >= context.sampleRate / 2) return [];
      const node = new BiquadFilterNode(context, {
        type: "peaking",
        frequency,
        Q: Math.SQRT2,
        gain: profile.eq[index],
      });
      return [{ node, index }];
    });

    this.#compressor = new DynamicsCompressorNode(context, {
      threshold: compressor.threshold,
      knee: compressor.knee,
      ratio: compressor.ratio,
      attack: compressor.attack / 1000,
      release: compressor.release / 1000,
    });
    this.#compressorDry = new GainNode(context, { gain: Number(!compressor.enabled) });
    this.#compressorWet = new GainNode(context, {
      gain: compressor.enabled ? amplitude(compressor.makeup) : 0,
    });
    this.#volume = new GainNode(context, { gain: profile.volume / 100 });
    this.#limiter = new AudioWorkletNode(context, "peak-limiter", {
      channelCount: 2,
      channelCountMode: "explicit",
      outputChannelCount: [2],
      parameterData: {
        enabled: Number(profile.limiter.enabled),
        ceiling: profile.limiter.ceiling,
        release: profile.limiter.release,
      },
    });
    this.#limiterEnabled = workletParameter(this.#limiter, "enabled");
    this.#limiterCeiling = workletParameter(this.#limiter, "ceiling");
    this.#limiterRelease = workletParameter(this.#limiter, "release");

    const equalizer = this.#bands[0].node;
    source.connect(this.#stereo).connect(equalizer);
    source.connect(this.#mono).connect(equalizer);
    let tail: AudioNode = equalizer;
    for (const { node } of this.#bands.slice(1)) tail = tail.connect(node);

    tail.connect(this.#compressor);
    tail.connect(this.#compressorDry);
    this.#compressor.connect(this.#compressorWet).connect(this.#volume);
    this.#compressorDry.connect(this.#volume);
    this.#volume.connect(this.#limiter).connect(context.destination);
  }

  update(profile: Profile): void {
    const time = this.#source.context.currentTime;
    const previous = this.#profile;
    this.#profile = profile;
    const change = (param: AudioParam, before: number, after: number) => {
      if (before !== after) ramp(param, after, time);
    };

    change(this.#stereo.gain, Number(!previous.mono), Number(!profile.mono));
    change(this.#mono.gain, Number(previous.mono), Number(profile.mono));
    for (const { node, index } of this.#bands) {
      change(node.gain, previous.eq[index], profile.eq[index]);
    }
    change(this.#volume.gain, previous.volume / 100, profile.volume / 100);

    const before = previous.compressor;
    const after = profile.compressor;
    change(this.#compressor.threshold, before.threshold, after.threshold);
    change(this.#compressor.knee, before.knee, after.knee);
    change(this.#compressor.ratio, before.ratio, after.ratio);
    change(this.#compressor.attack, before.attack / 1000, after.attack / 1000);
    change(this.#compressor.release, before.release / 1000, after.release / 1000);
    change(this.#compressorDry.gain, Number(!before.enabled), Number(!after.enabled));
    change(
      this.#compressorWet.gain,
      before.enabled ? amplitude(before.makeup) : 0,
      after.enabled ? amplitude(after.makeup) : 0,
    );

    change(this.#limiterEnabled, Number(previous.limiter.enabled), Number(profile.limiter.enabled));
    change(this.#limiterCeiling, previous.limiter.ceiling, profile.limiter.ceiling);
    change(this.#limiterRelease, previous.limiter.release, profile.limiter.release);
  }

  disconnect(): void {
    this.#source.disconnect(this.#stereo);
    this.#source.disconnect(this.#mono);
    this.#stereo.disconnect();
    this.#mono.disconnect();
    for (const { node } of this.#bands) node.disconnect();
    this.#compressor.disconnect();
    this.#compressorDry.disconnect();
    this.#compressorWet.disconnect();
    this.#volume.disconnect();
    this.#limiter.disconnect();
  }
}
