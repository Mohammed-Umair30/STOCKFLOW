
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import get_staff_or_admin

from app.schemas.order import (
    OrderCreate,
    OrderResponse,
    OrderPaginationResponse
)

from app.services import order_service


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


# STAFF + ADMIN: Create Order
@router.post(
    "/",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return order_service.create_order(
        db,
        order_data
    )


# STAFF + ADMIN: View All Orders
@router.get(
    "/",
    response_model=OrderPaginationResponse
)
def get_all_orders(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    order_status: str | None = Query(default=None),
    customer_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return order_service.get_all_orders(
        db=db,
        page=page,
        limit=limit,
        search=search,
        order_status=order_status,
        customer_id=customer_id
    )


# STAFF + ADMIN: View Customer Orders
@router.get(
    "/customer/{customer_id}",
    response_model=list[OrderResponse]
)
def get_customer_orders(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return order_service.get_customer_orders(
        db,
        customer_id
    )


# STAFF + ADMIN: View Single Order
@router.get(
    "/{order_id}",
    response_model=OrderResponse
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return order_service.get_order(
        db,
        order_id
    )


# STAFF + ADMIN: Cancel Order
@router.post(
    "/{order_id}/cancel",
    response_model=OrderResponse
)
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return order_service.cancel_order(
        db,
        order_id
    )
