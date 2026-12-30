import type { ComponentChildren } from "preact";
import styles from "./PopupHeader.module.css";

interface Props {
  hostname?: string;
  children?: ComponentChildren;
}

export function PopupHeader({ hostname, children }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.brandMark} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.brandText}>
          <h1>Tab Volume</h1>
          {hostname && <p title={hostname}>{hostname}</p>}
        </div>
      </div>
      {children}
    </header>
  );
}
