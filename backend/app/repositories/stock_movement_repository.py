
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.stock_movement import StockMovement
from app.models.product import Product


def create_stock_movement(
    db: Session,
    movement_data: dict
):
    movement = StockMovement(**movement_data)

    db.add(movement)
    db.flush()

    return movement


def get_stock_movement(
    db: Session,
    movement_id: int
):
    return (
        db.query(StockMovement)
        .filter(StockMovement.id == movement_id)
        .first()
    )


def get_product_stock_movements(
    db: Session,
    product_id: int
):
    return (
        db.query(StockMovement)
        .filter(StockMovement.product_id == product_id)
        .order_by(StockMovement.created_at.desc())
        .all()
    )


def get_all_stock_movements(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    movement_type: str | None = None,
    product_id: int | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None
):
    query = db.query(StockMovement)

    if search:
        query = (
            query
            .join(Product, StockMovement.product_id == Product.id)
            .filter(
                Product.name.ilike(f"%{search.strip()}%")
                | Product.sku.ilike(f"%{search.strip()}%")
            )
        )

    if movement_type:
        query = query.filter(
            StockMovement.movement_type == movement_type
        )

    if product_id is not None:
        query = query.filter(
            StockMovement.product_id == product_id
        )

    if start_date is not None:
        query = query.filter(
            StockMovement.created_at >= start_date
        )

    if end_date is not None:
        query = query.filter(
            StockMovement.created_at <= end_date
        )

    total = query.count()

    movements = (
        query
        .order_by(StockMovement.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return movements, total
