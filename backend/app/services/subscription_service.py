from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Subscription
from app.schemas import (
    DashboardResponse,
    SubscriptionCreate,
    SubscriptionOut,
    SubscriptionStatus,
    SubscriptionStatusUpdate,
)
from app.services.calculations import calculate_metrics, enrich_subscription


class SubscriptionNotFoundError(Exception):
    pass


def build_dashboard(db: Session, today: date | None = None) -> DashboardResponse:
    rows = db.scalars(select(Subscription).order_by(Subscription.next_renewal_date.asc())).all()
    enriched = [enrich_subscription(row, today) for row in rows]
    metrics = calculate_metrics(enriched)
    return DashboardResponse(
        metrics=metrics,
        subscriptions=[SubscriptionOut.model_validate(item) for item in enriched],
    )


def create_subscription(db: Session, payload: SubscriptionCreate) -> DashboardResponse:
    row = Subscription(
        service_name=payload.service_name,
        cost=payload.cost,
        billing_cycle=payload.billing_cycle,
        next_renewal_date=payload.next_renewal_date,
        status=SubscriptionStatus.ACTIVE,
    )
    db.add(row)
    db.commit()
    return build_dashboard(db)


def update_subscription_status(
    db: Session, subscription_id: str, payload: SubscriptionStatusUpdate
) -> DashboardResponse:
    row = db.get(Subscription, subscription_id)
    if row is None:
        raise SubscriptionNotFoundError(subscription_id)
    row.status = payload.status
    db.commit()
    return build_dashboard(db)
