
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)
from app.services import supplier_service

from app.schemas.supplier import (
    SupplierCreate,
    SupplierUpdate,
    SupplierResponse,
    SupplierPaginationResponse,
)


router = APIRouter(
    prefix="/suppliers",
    tags=["Suppliers"]
)


# ADMIN ONLY: Create Supplier
@router.post(
    "/",
    response_model=SupplierResponse,
    status_code=status.HTTP_201_CREATED
)
def create_supplier(
    supplier_data: SupplierCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    return supplier_service.create_supplier(
        db,
        supplier_data.model_dump()
    )


# STAFF + ADMIN: View All Suppliers
@router.get(
    "/",
    response_model=SupplierPaginationResponse
)
def get_all_suppliers(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    is_active: bool | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return supplier_service.get_all_suppliers(
        db=db,
        page=page,
        limit=limit,
        search=search,
        is_active=is_active,
    )


# STAFF + ADMIN: View Single Supplier
@router.get(
    "/{supplier_id}",
    response_model=SupplierResponse
)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    supplier = supplier_service.get_supplier(
        db,
        supplier_id
    )

    if supplier is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found"
        )

    return supplier


# ADMIN ONLY: Update Supplier
@router.put(
    "/{supplier_id}",
    response_model=SupplierResponse
)
def update_supplier(
    supplier_id: int,
    supplier_data: SupplierUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    supplier = supplier_service.update_supplier(
        db,
        supplier_id,
        supplier_data.model_dump(exclude_unset=True)
    )

    if supplier is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found"
        )

    return supplier


# ADMIN ONLY: Delete Supplier
@router.delete("/{supplier_id}")
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    deleted = supplier_service.delete_supplier(
        db,
        supplier_id
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found"
        )

    return {
        "message": "Supplier deleted successfully"
    }
