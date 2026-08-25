import { FormEvent, useState } from "react";
import type { BillingCycle } from "../types";
import styles from "./SubscriptionForm.module.css";

type SubscriptionFormProps = {
  onSubmit: (payload: {
    service_name: string;
    cost: number;
    billing_cycle: BillingCycle;
    next_renewal_date: string;
  }) => Promise<void>;
  submitting: boolean;
};

export function SubscriptionForm({ onSubmit, submitting }: SubscriptionFormProps) {
  const [serviceName, setServiceName] = useState("");
  const [cost, setCost] = useState("");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [nextRenewalDate, setNextRenewalDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsedCost = Number(cost);
    if (!serviceName.trim()) {
      setFormError("Enter a service name.");
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost <= 0) {
      setFormError("Enter a cost greater than 0.");
      return;
    }
    if (!nextRenewalDate) {
      setFormError("Choose a renewal date.");
      return;
    }

    await onSubmit({
      service_name: serviceName.trim(),
      cost: parsedCost,
      billing_cycle: billingCycle,
      next_renewal_date: nextRenewalDate,
    });

    setServiceName("");
    setCost("");
    setBillingCycle("MONTHLY");
    setNextRenewalDate("");
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-label="Add subscription">
      <div className={styles.header}>
        <h2>Add subscription</h2>
        <p>Server converts yearly cost to a monthly burn after you save.</p>
      </div>

      <label className={styles.field}>
        Service Name
        <input
          name="serviceName"
          type="text"
          maxLength={100}
          value={serviceName}
          onChange={(event) => setServiceName(event.target.value)}
          placeholder="Figma, Netflix, Notion…"
          required
        />
      </label>

      <div className={styles.row}>
        <label className={styles.field}>
          Cost
          <input
            name="cost"
            type="number"
            min="0.01"
            step="0.01"
            value={cost}
            onChange={(event) => setCost(event.target.value)}
            placeholder="15.99"
            required
          />
        </label>

        <label className={styles.field}>
          Billing Cycle
          <select
            name="billingCycle"
            value={billingCycle}
            onChange={(event) => setBillingCycle(event.target.value as BillingCycle)}
          >
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </label>
      </div>

      <label className={styles.field}>
        Next Renewal Date
        <input
          name="nextRenewalDate"
          type="date"
          value={nextRenewalDate}
          onChange={(event) => setNextRenewalDate(event.target.value)}
          required
        />
      </label>

      {formError ? <p className={styles.error}>{formError}</p> : null}

      <button className={styles.submit} type="submit" disabled={submitting}>
        {submitting ? "Adding…" : "Add Subscription"}
      </button>
    </form>
  );
}
