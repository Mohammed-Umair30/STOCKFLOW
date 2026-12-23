
from datetime import datetime
import math

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.product import Product
from app.repositories import stock_movement_repository


def create_stock_movement(
    db: Session,
    product_id: int,
    movement_data: dict
):
    try:
        # Lock product row to prevent concurrent stock updates
        product = (
            db.query(Product)
            .filter(Product.id == product_id)
            .with_for_update()
            .first()
        )

        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )

        movement_type = movement_data["movement_type"]
        quantity = movement_data["quantity"]

        previous_stock = product.stock_quantity

        if movement_type == "IN":
            new_stock = previous_stock + quantity

        elif movement_type == "OUT":
            if quantity > previous_stock:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Insufficient stock available"
                )

            new_stock = previous_stock - quantity

        else:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Invalid movement type"
            )

        # Update product stock
        product.stock_quantity = new_stock

        # Prepare movement history
        movement_record = {
            "product_id": product_id,
            "movement_type": movement_type,
            "quantity": quantity,
            "previous_stock": previous_stock,
            "new_stock": new_stock,
            "reference": movement_data.get("reference"),
            "notes": movement_data.get("notes")
        }

        movement = stock_movement_repository.create_stock_movement(
            db,
            movement_record
        )

        # Commit both operations together
        db.commit()
        db.refresh(movement)
        db.refresh(product)

        return movement

    except Exception:
        db.rollback()
        raise


def get_stock_movement(
    db: Session,
    movement_id: int
):
    movement = stock_movement_repository.get_stock_movement(
        db,
        movement_id
    )

    if movement is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stock movement not found"
        )

    return movement


def get_product_stock_movements(
    db: Session,
    product_id: int
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return stock_movement_repository.get_product_stock_movements(
        db,
        product_id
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
    if movement_type:
        movement_type = movement_type.upper()

        if movement_type not in {"IN", "OUT"}:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Movement type must be IN or OUT"
            )

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Start date cannot be later than end date"
        )

    movements, total = (
        stock_movement_repository.get_all_stock_movements(
            db=db,
            page=page,
            limit=limit,
            search=search,
            movement_type=movement_type,
            product_id=product_id,
            start_date=start_date,
            end_date=end_date
        )
    )

    return {
        "items": movements,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total > 0 else 0
    }
