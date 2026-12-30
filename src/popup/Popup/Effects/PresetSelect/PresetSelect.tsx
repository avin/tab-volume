import styles from "./PresetSelect.module.css";

interface Props {
  effectLabel: string;
  options: readonly { id: string; label: string }[];
  value: string;
  hasCustom: boolean;
  onChange: (value: string) => void;
}

export function PresetSelect({ effectLabel, options, value, hasCustom, onChange }: Props) {
  return (
    <div className={styles.field}>
      <select
        className={styles.select}
        aria-label={`${effectLabel} preset`}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        {options.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
        {hasCustom && <option value="custom">Custom</option>}
      </select>
    </div>
  );
}
