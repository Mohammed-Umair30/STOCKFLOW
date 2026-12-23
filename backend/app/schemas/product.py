
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):

    name: str = Field(min_length=2, max_length=150)

    sku: str = Field(min_length=2, max_length=50)

    description: str | None = None

    category: str | None = Field(default=None, max_length=100)

    price: Decimal = Field(ge=0, max_digits=12, decimal_places=2)

    stock_quantity: int = Field(default=0, ge=0)

    reorder_level: int = Field(default=5, ge=0)

    supplier_id: int = Field(gt=0)


class ProductUpdate(BaseModel):

    name: str | None = Field(default=None, min_length=2, max_length=150)

    sku: str | None = Field(default=None, min_length=2, max_length=50)

    description: str | None = None

    category: str | None = Field(default=None, max_length=100)

    price: Decimal | None = Field(
        default=None, ge=0, max_digits=12, decimal_places=2
    )

    stock_quantity: int | None = Field(default=None, ge=0)

    reorder_level: int | None = Field(default=None, ge=0)

    supplier_id: int | None = Field(default=None, gt=0)


class ProductResponse(BaseModel):

    id: int
    name: str
    sku: str
    description: str | None
    category: str | None
    price: Decimal
    stock_quantity: int
    reorder_level: int
    supplier_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProductPaginationResponse(BaseModel):

    items: list[ProductResponse]

    total: int

    page: int

    limit: int

    total_pages: int
