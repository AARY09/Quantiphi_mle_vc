import { useCallback, useEffect, useState } from "react";
import { createSubscription, fetchDashboard, updateSubscriptionStatus } from "./api/client";
import { MetricCards } from "./components/MetricCards";
import { SubscriptionForm } from "./components/SubscriptionForm";
import { SubscriptionTable } from "./components/SubscriptionTable";
import type { DashboardResponse, SubscriptionCreatePayload, SubscriptionStatus } from "./types";
import styles from "./App.module.css";

const emptyDashboard: DashboardResponse = {
  metrics: { total_monthly_burn_rate: "0.00", upcoming_renewals_count: 0 },
  subscriptions: [],
};

export default function App() {
  const [dashboard, setDashboard] = useState<DashboardResponse>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    const data = await fetchDashboard();
    setDashboard(data);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadDashboard();
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load dashboard");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadDashboard]);

  async function handleCreate(payload: SubscriptionCreatePayload) {
    setSubmitting(true);
    setError(null);
    try {
      const data = await createSubscription(payload);
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add subscription");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id: string, status: SubscriptionStatus) {
    setTogglingId(id);
    setError(null);
    try {
      const data = await updateSubscriptionStatus(id, status);
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update subscription");
    } finally {
      setTogglingId(null);
    }
  }

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <p className={styles.brandMark}>ST</p>
        <div>
          <p className={styles.brand}>SubTrack</p>
          <p className={styles.brandSub}>Renewal dashboard</p>
        </div>
        <nav className={styles.nav} aria-label="Primary">
          <span className={styles.navActive}>Dashboard</span>
        </nav>
        <p className={styles.sideNote}>Pause never deletes. Burn rate and renewal alerts are calculated by FastAPI.</p>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>{today}</p>
            <h1>Renewal dashboard</h1>
            <p className={styles.lede}>Track SaaS and streaming spend, the next 7 days of renewals, and monthly cash-flow burn.</p>
          </div>
        </header>

        {error ? <p className={styles.banner}>{error}</p> : null}

        {loading ? (
          <div className={styles.skeleton} aria-busy="true">
            <div className={styles.skelCard} />
            <div className={styles.skelCard} />
            <div className={styles.skelWide} />
          </div>
        ) : (
          <>
            <MetricCards
              metrics={dashboard.metrics}
              subscriptionCount={dashboard.subscriptions.length}
            />
            <div className={styles.layout}>
              <SubscriptionTable
                subscriptions={dashboard.subscriptions}
                togglingId={togglingId}
                onToggle={handleToggle}
              />
              <SubscriptionForm onSubmit={handleCreate} submitting={submitting} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
