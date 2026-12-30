import { useId } from "preact/hooks";
import styles from "./Band.module.css";

interface Props {
  frequency: number;
  value: number;
  maxGain: number;
  onChange: (value: number) => void;
}

function formatGain(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${-value}`;
  return "0";
}

export function Band({ frequency, value, maxGain, onChange }: Props) {
  const id = useId();
  const position = ((maxGain - value) / (2 * maxGain)) * 100;
  const gainLabel = formatGain(value);
  const frequencyLabel = frequency >= 1000 ? `${frequency / 1000}k` : Math.round(frequency);

  return (
    <div className={styles.band} data-adjusted={value !== 0}>
      <output for={id} className={styles.value} aria-live="off">
        {gainLabel}
      </output>
      <div
        className={styles.control}
        style={{
          "--position": `${position}%`,
          "--gain-start": `${Math.min(position, 50)}%`,
          "--gain-size": `${Math.abs(position - 50)}%`,
        }}
      >
        <div className={styles.rail} aria-hidden="true">
          <span className={styles.gain} />
          <span className={styles.thumb} />
        </div>
        <input
          id={id}
          type="range"
          min={-maxGain}
          max={maxGain}
          step={0.5}
          value={value}
          aria-label={`${frequency} Hz gain`}
          aria-valuetext={`${gainLabel} dB`}
          aria-orientation="vertical"
          onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
      </div>
      <span className={styles.frequency} aria-hidden="true">
        {frequencyLabel}
      </span>
    </div>
  );
}
