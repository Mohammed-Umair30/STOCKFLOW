
import math

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.supplier import Supplier
from app.repositories import product_repository


def validate_supplier(db: Session, supplier_id: int):
    supplier = (
        db.query(Supplier)
        .filter(Supplier.id == supplier_id)
        .first()
    )

    if supplier is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found"
        )


def create_product(db: Session, product_data: dict):

    validate_supplier(db, product_data["supplier_id"])

    existing_product = product_repository.get_product_by_sku(
        db, product_data["sku"]
    )

    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product SKU already exists"
        )

    try:
        return product_repository.create_product(db, product_data)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product could not be created due to a database conflict"
        )


def get_product(db: Session, product_id: int):
    return product_repository.get_product(db, product_id)


def get_all_products(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    category: str | None = None,
    supplier_id: int | None = None,
    stock_status: str | None = None,
):
    if stock_status not in (None, "in_stock", "low_stock", "out_of_stock"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid stock_status. Use in_stock, low_stock or out_of_stock"
        )

    products, total = product_repository.get_all_products(
        db=db,
        page=page,
        limit=limit,
        search=search,
        category=category,
        supplier_id=supplier_id,
        stock_status=stock_status,
    )

    return {
        "items": products,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total else 0,
    }


def update_product(
    db: Session,
    product_id: int,
    update_data: dict
):

    product = product_repository.get_product(db, product_id)

    if product is None:
        return None

    required_fields = [
        "name",
        "sku",
        "price",
        "stock_quantity",
        "reorder_level",
        "supplier_id"
    ]

    for field in required_fields:
        if field in update_data and update_data[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null"
            )

    if "supplier_id" in update_data:
        validate_supplier(db, update_data["supplier_id"])

    if "sku" in update_data:
        existing_product = product_repository.get_product_by_sku(
            db, update_data["sku"]
        )

        if existing_product and existing_product.id != product_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Product SKU already exists"
            )

    try:
        return product_repository.update_product(
            db, product_id, update_data
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product could not be updated due to a database conflict"
        )


def delete_product(db: Session, product_id: int):
    try:
        return product_repository.delete_product(db, product_id)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product cannot be deleted due to a database constraint"
        )
