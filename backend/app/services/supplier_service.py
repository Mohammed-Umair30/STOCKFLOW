
import math

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import supplier_repository


def create_supplier(db: Session, supplier_data: dict):
    return supplier_repository.create_supplier(
        db,
        supplier_data
    )


def get_supplier(db: Session, supplier_id: int):
    return supplier_repository.get_supplier(
        db,
        supplier_id
    )


def get_all_suppliers(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    is_active: bool | None = None,
):
    suppliers, total = supplier_repository.get_all_suppliers(
        db=db,
        page=page,
        limit=limit,
        search=search,
        is_active=is_active,
    )

    return {
        "items": suppliers,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total else 0,
    }


def update_supplier(
    db: Session,
    supplier_id: int,
    update_data: dict
):
    return supplier_repository.update_supplier(
        db,
        supplier_id,
        update_data
    )


def delete_supplier(db: Session, supplier_id: int):
    return supplier_repository.delete_supplier(
        db,
        supplier_id
    )
