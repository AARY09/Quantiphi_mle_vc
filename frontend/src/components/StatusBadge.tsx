import type { DisplayStatus } from "../types";
import styles from "./StatusBadge.module.css";

type StatusBadgeProps = {
  status: DisplayStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const className =
    status === "Renewing Soon"
      ? `${styles.badge} ${styles.soon}`
      : status === "Paused"
        ? `${styles.badge} ${styles.paused}`
        : `${styles.badge} ${styles.active}`;

  return <span className={className}>{status}</span>;
}
