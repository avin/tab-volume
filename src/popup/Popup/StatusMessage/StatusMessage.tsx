import styles from "./StatusMessage.module.css";

interface Props {
  variant: "error" | "loading";
  children: string;
}

export function StatusMessage({ variant, children }: Props) {
  return (
    <p
      className={styles.message}
      data-variant={variant}
      role={variant === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
