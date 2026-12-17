
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PurchaseItemCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)
    unit_cost: Decimal = Field(
        ge=0,
        max_digits=12,
        decimal_places=2
    )


class PurchaseCreate(BaseModel):
    supplier_id: int = Field(gt=0)
    items: list[PurchaseItemCreate] = Field(min_length=1)


class PurchaseItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_cost: Decimal
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class PurchaseResponse(BaseModel):
    id: int
    supplier_id: int
    status: Literal["RECEIVED", "CANCELLED"]
    total_amount: Decimal
    created_at: datetime
    updated_at: datetime
    items: list[PurchaseItemResponse]

    model_config = ConfigDict(from_attributes=True)


class PurchasePaginationResponse(BaseModel):
    items: list[PurchaseResponse]
    total: int
    page: int
    limit: int
    total_pages: int
