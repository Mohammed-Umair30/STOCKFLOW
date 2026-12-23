
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)
from app.services import product_service

from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductPaginationResponse,
)


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


# ADMIN ONLY: Create Product
@router.post(
    "/",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED
)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    return product_service.create_product(
        db,
        product_data.model_dump()
    )


# STAFF + ADMIN: View All Products
@router.get(
    "/",
    response_model=ProductPaginationResponse
)
def get_all_products(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    category: str | None = Query(default=None, min_length=1),
    supplier_id: int | None = Query(default=None, gt=0),
    stock_status: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return product_service.get_all_products(
        db=db,
        page=page,
        limit=limit,
        search=search,
        category=category,
        supplier_id=supplier_id,
        stock_status=stock_status,
    )


# STAFF + ADMIN: View Single Product
@router.get(
    "/{product_id}",
    response_model=ProductResponse
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    product = product_service.get_product(db, product_id)

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


# ADMIN ONLY: Update Product
@router.put(
    "/{product_id}",
    response_model=ProductResponse
)
def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    product = product_service.update_product(
        db,
        product_id,
        product_data.model_dump(exclude_unset=True)
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


# ADMIN ONLY: Delete Product
@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    deleted = product_service.delete_product(db, product_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return {
        "message": "Product deleted successfully"
    }
