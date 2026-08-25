from datetime import date
from decimal import Decimal
from types import SimpleNamespace

from app.schemas import BillingCycle, DisplayStatus, SubscriptionStatus
from app.services.calculations import (
    calculate_metrics,
    days_until_renewal,
    enrich_subscription,
    is_renewing_soon,
    normalized_monthly_cost,
)


def test_yearly_cost_is_divided_by_twelve():
    assert normalized_monthly_cost(Decimal("120.00"), BillingCycle.YEARLY) == Decimal("10.00")
    assert normalized_monthly_cost(Decimal("15.99"), BillingCycle.MONTHLY) == Decimal("15.99")


def test_renewal_window():
    today = date(2026, 8, 25)
    assert days_until_renewal(date(2026, 9, 1), today) == 7
    assert is_renewing_soon(SubscriptionStatus.ACTIVE, 7) is True
    assert is_renewing_soon(SubscriptionStatus.ACTIVE, 8) is False
    assert is_renewing_soon(SubscriptionStatus.PAUSED, 2) is False


def test_paused_excluded_from_metrics():
    today = date(2026, 8, 25)
    active = enrich_subscription(
        SimpleNamespace(
            id="1",
            service_name="Netflix",
            cost=Decimal("155.88"),
            billing_cycle=BillingCycle.YEARLY,
            next_renewal_date=date(2026, 8, 28),
            status=SubscriptionStatus.ACTIVE,
        ),
        today,
    )
    paused = enrich_subscription(
        SimpleNamespace(
            id="2",
            service_name="Spotify",
            cost=Decimal("10.00"),
            billing_cycle=BillingCycle.MONTHLY,
            next_renewal_date=date(2026, 8, 26),
            status=SubscriptionStatus.PAUSED,
        ),
        today,
    )
    assert active["display_status"] == DisplayStatus.RENEWING_SOON
    assert paused["display_status"] == DisplayStatus.PAUSED
    metrics = calculate_metrics([active, paused])
    assert metrics["total_monthly_burn_rate"] == Decimal("12.99")
    assert metrics["upcoming_renewals_count"] == 1


if __name__ == "__main__":
    test_yearly_cost_is_divided_by_twelve()
    test_renewal_window()
    test_paused_excluded_from_metrics()
    print("calculation tests passed")
