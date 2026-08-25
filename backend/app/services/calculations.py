from datetime import date
from decimal import ROUND_HALF_UP, Decimal

from app.schemas import BillingCycle, DisplayStatus, SubscriptionStatus

MONEY_QUANTUM = Decimal("0.01")
RENEWAL_WINDOW_DAYS = 7


def quantize_money(value: Decimal) -> Decimal:
    return value.quantize(MONEY_QUANTUM, rounding=ROUND_HALF_UP)


def to_decimal(value: Decimal | float | int | str) -> Decimal:
    return Decimal(str(value))


def normalized_monthly_cost(cost: Decimal | float, billing_cycle: BillingCycle) -> Decimal:
    amount = to_decimal(cost)
    if billing_cycle == BillingCycle.YEARLY:
        amount = amount / Decimal(12)
    return quantize_money(amount)


def days_until_renewal(next_renewal_date: date, today: date | None = None) -> int:
    current = today or date.today()
    return (next_renewal_date - current).days


def is_renewing_soon(status: SubscriptionStatus, days: int) -> bool:
    return status == SubscriptionStatus.ACTIVE and 0 <= days <= RENEWAL_WINDOW_DAYS


def display_status(status: SubscriptionStatus, days: int) -> DisplayStatus:
    if status == SubscriptionStatus.PAUSED:
        return DisplayStatus.PAUSED
    if is_renewing_soon(status, days):
        return DisplayStatus.RENEWING_SOON
    return DisplayStatus.ACTIVE


def enrich_subscription(subscription, today: date | None = None) -> dict:
    days = days_until_renewal(subscription.next_renewal_date, today)
    monthly = normalized_monthly_cost(subscription.cost, subscription.billing_cycle)
    return {
        "id": subscription.id,
        "service_name": subscription.service_name,
        "cost": quantize_money(to_decimal(subscription.cost)),
        "billing_cycle": subscription.billing_cycle,
        "next_renewal_date": subscription.next_renewal_date,
        "status": subscription.status,
        "normalized_monthly_cost": monthly,
        "days_until_renewal": days,
        "is_renewing_soon": is_renewing_soon(subscription.status, days),
        "display_status": display_status(subscription.status, days),
    }


def calculate_metrics(enriched: list[dict]) -> dict:
    burn = Decimal("0.00")
    upcoming = 0
    for item in enriched:
        if item["status"] != SubscriptionStatus.ACTIVE:
            continue
        burn += item["normalized_monthly_cost"]
        if item["is_renewing_soon"]:
            upcoming += 1
    return {
        "total_monthly_burn_rate": quantize_money(burn),
        "upcoming_renewals_count": upcoming,
    }
