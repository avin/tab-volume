import styles from "./Toggle.module.css";

interface Props {
  label: string;
  accessibleLabel?: string;
  className?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, accessibleLabel, className, checked, disabled, onChange }: Props) {
  return (
    <label className={className ? `${styles.toggle} ${className}` : styles.toggle}>
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        aria-label={accessibleLabel}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className={styles.track} aria-hidden="true" />
    </label>
  );
}
