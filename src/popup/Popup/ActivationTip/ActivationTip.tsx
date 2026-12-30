import styles from "./ActivationTip.module.css";

interface Props {
  onDismiss: () => void;
}

export function ActivationTip({ onDismiss }: Props) {
  return (
    <aside className={styles.tip} aria-label="How Tab Volume works">
      <svg className={styles.icon} viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7.25" />
        <path d="M9 8.25v4M9 5.5v.01" />
      </svg>
      <p>
        <strong>Works only where you turn it on.</strong>
        Click the toolbar icon in each new tab or site.
      </p>
      <button type="button" onClick={onDismiss}>
        Got it
      </button>
    </aside>
  );
}
