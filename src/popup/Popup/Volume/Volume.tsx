import { Range } from "@/popup/common/Range/Range";
import { Toggle } from "@/popup/common/Toggle/Toggle";
import styles from "./Volume.module.css";

interface Props {
  volume: number;
  isMono: boolean;
  onVolumeChange: (volume: number) => void;
  onMonoChange: (isMono: boolean) => void;
}

export function Volume({ volume, isMono, onVolumeChange, onMonoChange }: Props) {
  return (
    <section className={styles.volume} aria-labelledby="volume-label">
      <div className={styles.heading}>
        <div>
          <label className={styles.label} id="volume-label" for="volume">
            Volume
          </label>
          <output className={styles.value} for="volume" aria-live="off">
            {volume}
            <span>%</span>
          </output>
        </div>
        <Toggle label="Mono" checked={isMono} onChange={onMonoChange} />
      </div>
      <Range
        id="volume"
        min={0}
        max={200}
        step={1}
        value={volume}
        valueText={`${volume}%`}
        onChange={onVolumeChange}
      />
      <div className={styles.scale} aria-hidden="true">
        <span>0%</span>
        <span>100%</span>
        <span>200%</span>
      </div>
    </section>
  );
}
