import { useId } from "preact/hooks";
import { Range } from "@/popup/common/Range/Range";
import styles from "./Slider.module.css";

export type SliderUnit = "dB" | "ms" | ":1";

interface Props {
  label: string;
  unit: SliderUnit;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

export function Slider({ label, unit, value, ...range }: Props) {
  const id = useId();
  const signedValue = value < 0 ? `−${-value}` : String(value);
  const formatted = unit === ":1" ? signedValue + unit : `${signedValue} ${unit}`;

  return (
    <div>
      <div className={styles.heading}>
        <label for={id}>{label}</label>
        <output for={id} aria-live="off">
          {formatted}
        </output>
      </div>
      <Range {...range} value={value} id={id} valueText={formatted} variant="compact" />
    </div>
  );
}
