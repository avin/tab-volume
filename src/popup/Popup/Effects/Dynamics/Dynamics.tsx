import { Toggle } from "@/popup/common/Toggle/Toggle";
import { Slider, type SliderUnit } from "./Slider/Slider";
import styles from "./Dynamics.module.css";

interface Control<Key extends string> {
  key: Key;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: SliderUnit;
}

interface Props<Key extends string, Settings extends Record<Key, number> & { enabled: boolean }> {
  enableLabel: string;
  settings: Settings;
  controls: readonly Control<Key>[];
  onChange: (settings: Settings) => void;
}

export function Dynamics<
  Key extends string,
  Settings extends Record<Key, number> & { enabled: boolean },
>({ enableLabel, settings, controls, onChange }: Props<Key, Settings>) {
  return (
    <div className={styles.dynamics}>
      <Toggle
        label={enableLabel}
        className={styles.enableSwitch}
        checked={settings.enabled}
        onChange={(enabled) => onChange({ ...settings, enabled })}
      />
      <div className={styles.grid}>
        {controls.map(({ key, ...control }) => (
          <Slider
            key={key}
            {...control}
            value={settings[key]}
            onChange={(value) => onChange({ ...settings, [key]: value })}
          />
        ))}
      </div>
    </div>
  );
}
