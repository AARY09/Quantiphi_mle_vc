import type { Subscription, SubscriptionStatus } from "../types";
import { avatarTone, formatCurrency, formatDate, serviceInitials } from "../format";
import { StatusBadge } from "./StatusBadge";
import styles from "./SubscriptionTable.module.css";

function formatCycle(cycle: Subscription["billing_cycle"]): string {
  return cycle === "YEARLY" ? "Yearly" : "Monthly";
}

function renewalCopy(days: number): string {
  if (days === 0) {
    return "Renews today";
  }
  if (days === 1) {
    return "Tomorrow";
  }
  if (days < 0) {
    return `${Math.abs(days)}d overdue`;
  }
  return `In ${days} days`;
}

type SubscriptionTableProps = {
  subscriptions: Subscription[];
  togglingId: string | null;
  onToggle: (id: string, status: SubscriptionStatus) => void;
};

export function SubscriptionTable({ subscriptions, togglingId, onToggle }: SubscriptionTableProps) {
  if (subscriptions.length === 0) {
    return (
      <section className={styles.empty}>
        <span className={styles.emptyMark}>+</span>
        <h2>No subscriptions yet</h2>
        <p>Add a SaaS or streaming service to start tracking monthly burn and the next 7 days of renewals.</p>
      </section>
    );
  }

  return (
    <section className={styles.wrap}>
      <div className={styles.heading}>
        <div>
          <h2>Subscriptions</h2>
          <p>Pause keeps the record. Cost drops out of burn until you activate it again.</p>
        </div>
        <span className={styles.count}>{subscriptions.length}</span>
      </div>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Service</th>
              <th>Cost</th>
              <th>Billing cycle</th>
              <th>Next renewal</th>
              <th>Status</th>
              <th>Active / Paused</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => {
              const paused = subscription.status === "PAUSED";
              const nextStatus: SubscriptionStatus = paused ? "ACTIVE" : "PAUSED";
              return (
                <tr key={subscription.id} className={paused ? styles.paused : undefined}>
                  <td>
                    <div className={styles.service}>
                      <span className={`${styles.avatar} ${styles[`tone${avatarTone(subscription.service_name)}`]}`}>
                        {serviceInitials(subscription.service_name)}
                      </span>
                      <strong>{subscription.service_name}</strong>
                    </div>
                  </td>
                  <td>
                    <div className={styles.cost}>
                      <strong>{formatCurrency(subscription.cost)}</strong>
                      <span>{formatCurrency(subscription.normalized_monthly_cost)}/mo</span>
                    </div>
                  </td>
                  <td>{formatCycle(subscription.billing_cycle)}</td>
                  <td>
                    <div className={styles.cost}>
                      <strong>{formatDate(subscription.next_renewal_date)}</strong>
                      <span>{renewalCopy(subscription.days_until_renewal)}</span>
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={subscription.display_status} />
                  </td>
                  <td>
                    <label className={styles.toggle}>
                      <input
                        type="checkbox"
                        checked={!paused}
                        disabled={togglingId === subscription.id}
                        onChange={() => onToggle(subscription.id, nextStatus)}
                        aria-label={`${paused ? "Activate" : "Pause"} ${subscription.service_name}`}
                      />
                      <span className={styles.track} aria-hidden="true" />
                      <span className={styles.toggleLabel}>{paused ? "Paused" : "Active"}</span>
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
