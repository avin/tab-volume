import { BAND_FREQUENCIES } from "@/profile";
import { Band } from "./Band/Band";
import styles from "./Equalizer.module.css";

const MAX_BAND_GAIN = 12;

interface Props {
  gains: number[];
  onChange: (gains: number[]) => void;
}

export function Equalizer({ gains, onChange }: Props) {
  function changeBand(index: number, gain: number) {
    const updatedGains = [...gains];
    updatedGains[index] = gain;
    onChange(updatedGains);
  }

  return (
    <div className={styles.equalizer}>
      <div className={styles.scale} aria-hidden="true">
        <span>+{MAX_BAND_GAIN}</span>
        <span>0</span>
        <span>−{MAX_BAND_GAIN}</span>
      </div>
      <div className={styles.bands}>
        {BAND_FREQUENCIES.map((frequency, index) => (
          <Band
            key={frequency}
            frequency={frequency}
            value={gains[index]}
            maxGain={MAX_BAND_GAIN}
            onChange={(gain) => changeBand(index, gain)}
          />
        ))}
      </div>
      <div className={styles.units} aria-hidden="true">
        <span>dB</span>
        <span>Hz</span>
      </div>
    </div>
  );
}
