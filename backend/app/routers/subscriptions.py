from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import DashboardResponse, SubscriptionCreate, SubscriptionStatusUpdate
from app.services.subscription_service import (
    SubscriptionNotFoundError,
    build_dashboard,
    create_subscription,
    update_subscription_status,
)

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    return build_dashboard(db)


@router.post("/subscriptions", response_model=DashboardResponse, status_code=status.HTTP_201_CREATED)
def post_subscription(payload: SubscriptionCreate, db: Session = Depends(get_db)):
    return create_subscription(db, payload)


@router.patch("/subscriptions/{subscription_id}", response_model=DashboardResponse)
def patch_subscription_status(
    subscription_id: str,
    payload: SubscriptionStatusUpdate,
    db: Session = Depends(get_db),
):
    try:
        return update_subscription_status(db, subscription_id, payload)
    except SubscriptionNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
