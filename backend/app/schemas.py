from datetime import date
from decimal import Decimal
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class BillingCycle(str, Enum):
    MONTHLY = "MONTHLY"
    YEARLY = "YEARLY"


class SubscriptionStatus(str, Enum):
    ACTIVE = "ACTIVE"
    PAUSED = "PAUSED"


class DisplayStatus(str, Enum):
    ACTIVE = "Active"
    PAUSED = "Paused"
    RENEWING_SOON = "Renewing Soon"


class SubscriptionCreate(BaseModel):
    service_name: str = Field(..., min_length=1, max_length=100)
    cost: Decimal = Field(..., gt=0, max_digits=12, decimal_places=2)
    billing_cycle: BillingCycle
    next_renewal_date: date

    @field_validator("service_name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Service name is required")
        return cleaned


class SubscriptionStatusUpdate(BaseModel):
    status: SubscriptionStatus


class SubscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    service_name: str
    cost: Decimal
    billing_cycle: BillingCycle
    next_renewal_date: date
    status: SubscriptionStatus
    normalized_monthly_cost: Decimal
    days_until_renewal: int
    is_renewing_soon: bool
    display_status: DisplayStatus


class DashboardMetrics(BaseModel):
    total_monthly_burn_rate: Decimal
    upcoming_renewals_count: int


class DashboardResponse(BaseModel):
    metrics: DashboardMetrics
    subscriptions: list[SubscriptionOut]
