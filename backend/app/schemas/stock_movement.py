
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StockMovementCreate(BaseModel):
    movement_type: Literal["IN", "OUT"]

    quantity: int = Field(
        gt=0,
        description="Quantity must be greater than zero"
    )

    reference: str | None = Field(
        default=None,
        max_length=100
    )

    notes: str | None = Field(
        default=None,
        max_length=1000
    )


class StockMovementResponse(BaseModel):
    id: int
    product_id: int
    movement_type: Literal["IN", "OUT"]
    quantity: int
    previous_stock: int
    new_stock: int
    reference: str | None
    notes: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StockMovementPaginationResponse(BaseModel):
    items: list[StockMovementResponse]
    total: int
    page: int
    limit: int
    total_pages: int
