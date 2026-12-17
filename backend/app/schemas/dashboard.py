
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class DashboardSummaryResponse(BaseModel):
    total_products: int
    total_suppliers: int
    total_customers: int
    total_inventory_value: Decimal
    total_sales: Decimal
    total_purchases: Decimal
    low_stock_count: int
    out_of_stock_count: int


class LowStockProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    stock_quantity: int
    reorder_level: int

    model_config = ConfigDict(from_attributes=True)


class OutOfStockProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    stock_quantity: int
    reorder_level: int

    model_config = ConfigDict(from_attributes=True)


class RecentOrderResponse(BaseModel):
    id: int
    customer_id: int
    status: str
    total_amount: Decimal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RecentStockMovementResponse(BaseModel):
    id: int
    product_id: int
    movement_type: str
    quantity: int
    previous_stock: int
    new_stock: int
    reference: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
