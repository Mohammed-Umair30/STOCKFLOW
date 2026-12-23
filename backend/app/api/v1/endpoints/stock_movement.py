
from datetime import datetime

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)
from app.schemas.stock_movement import (
    StockMovementCreate,
    StockMovementResponse,
    StockMovementPaginationResponse
)
from app.services import stock_movement_service


router = APIRouter(
    tags=["Stock Movements"]
)


# Admin Only: Create Stock Movement
@router.post(
    "/products/{product_id}/stock-movements",
    response_model=StockMovementResponse,
    status_code=status.HTTP_201_CREATED
)
def create_stock_movement(
    product_id: int,
    movement_data: StockMovementCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    return stock_movement_service.create_stock_movement(
        db=db,
        product_id=product_id,
        movement_data=movement_data.model_dump()
    )


# Staff + Admin: View Product Stock Movements
@router.get(
    "/products/{product_id}/stock-movements",
    response_model=list[StockMovementResponse]
)
def get_product_stock_movements(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return stock_movement_service.get_product_stock_movements(
        db,
        product_id
    )


# Staff + Admin: View Single Stock Movement
@router.get(
    "/stock-movements/{movement_id}",
    response_model=StockMovementResponse
)
def get_stock_movement(
    movement_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return stock_movement_service.get_stock_movement(
        db,
        movement_id
    )


# Staff + Admin: View All Stock Movements
@router.get(
    "/stock-movements",
    response_model=StockMovementPaginationResponse
)
def get_all_stock_movements(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    movement_type: str | None = Query(default=None),
    product_id: int | None = Query(default=None, gt=0),
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return stock_movement_service.get_all_stock_movements(
        db=db,
        page=page,
        limit=limit,
        search=search,
        movement_type=movement_type,
        product_id=product_id,
        start_date=start_date,
        end_date=end_date
    )
