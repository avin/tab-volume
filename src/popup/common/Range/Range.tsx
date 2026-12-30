import styles from "./Range.module.css";

interface Props {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueText: string;
  variant?: "standard" | "compact";
  onChange: (value: number) => void;
}

export function Range({ id, value, min, max, step, valueText, variant, onChange }: Props) {
  const fillPercentage = ((value - min) / (max - min)) * 100;

  return (
    <input
      className={styles.range}
      data-variant={variant}
      type="range"
      id={id}
      min={min}
      max={max}
      step={step}
      value={value}
      aria-valuetext={valueText}
      style={{ "--fill": `${fillPercentage}%` }}
      onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
    />
  );
}
