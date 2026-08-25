import type { DashboardMetrics } from "../types";
import { formatCurrency } from "../format";
import styles from "./MetricCards.module.css";

type MetricCardsProps = {
  metrics: DashboardMetrics;
  subscriptionCount: number;
};

export function MetricCards({ metrics, subscriptionCount }: MetricCardsProps) {
  const upcoming = metrics.upcoming_renewals_count;

  return (
    <section className={styles.grid} aria-label="Dashboard metrics">
      <article className={styles.card}>
        <div className={styles.top}>
          <p className={styles.label}>Total Monthly Burn Rate</p>
          <span className={styles.chip}>Normalized</span>
        </div>
        <p className={styles.value}>{formatCurrency(metrics.total_monthly_burn_rate)}</p>
        <p className={styles.hint}>
          Active services only. Yearly plans are converted to monthly on the server ({subscriptionCount} tracked).
        </p>
      </article>
      <article className={`${styles.card} ${upcoming > 0 ? styles.alert : styles.calm}`}>
        <div className={styles.top}>
          <p className={styles.label}>Upcoming Renewals</p>
          <span className={`${styles.chip} ${upcoming > 0 ? styles.chipWarn : ""}`}>Next 7 days</span>
        </div>
        <p className={styles.value}>{upcoming}</p>
        <p className={styles.hint}>
          {upcoming === 1
            ? "1 active subscription renews within a week."
            : `${upcoming} active subscriptions renew within a week.`}
        </p>
      </article>
    </section>
  );
}
