
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import get_staff_or_admin

from app.schemas.dashboard import (
    DashboardSummaryResponse,
    LowStockProductResponse,
    OutOfStockProductResponse,
    RecentOrderResponse,
    RecentStockMovementResponse,
)

from app.services import dashboard_service


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_staff_or_admin)]
)


@router.get(
    "/summary",
    response_model=DashboardSummaryResponse
)
def get_dashboard_summary(
    db: Session = Depends(get_db)
):
    return dashboard_service.get_dashboard_summary(db)


@router.get(
    "/low-stock",
    response_model=list[LowStockProductResponse]
)
def get_low_stock_products(
    db: Session = Depends(get_db)
):
    return dashboard_service.get_low_stock_products(db)


@router.get(
    "/out-of-stock",
    response_model=list[OutOfStockProductResponse]
)
def get_out_of_stock_products(
    db: Session = Depends(get_db)
):
    return dashboard_service.get_out_of_stock_products(db)


@router.get(
    "/recent-orders",
    response_model=list[RecentOrderResponse]
)
def get_recent_orders(
    limit: int = Query(default=5, ge=1, le=50),
    db: Session = Depends(get_db)
):
    return dashboard_service.get_recent_orders(db, limit)


@router.get(
    "/recent-stock-movements",
    response_model=list[RecentStockMovementResponse]
)
def get_recent_stock_movements(
    limit: int = Query(default=5, ge=1, le=50),
    db: Session = Depends(get_db)
):
    return dashboard_service.get_recent_stock_movements(db, limit)
