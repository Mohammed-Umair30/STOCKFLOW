
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)

from app.schemas.purchase import (
    PurchaseCreate,
    PurchaseResponse,
    PurchasePaginationResponse
)

from app.services import purchase_service


router = APIRouter(
    prefix="/purchases",
    tags=["Purchases"]
)


# ADMIN ONLY: Create Purchase
@router.post(
    "/",
    response_model=PurchaseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_purchase(
    purchase_data: PurchaseCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    return purchase_service.create_purchase(
        db,
        purchase_data
    )


# STAFF + ADMIN: View All Purchases
@router.get(
    "/",
    response_model=PurchasePaginationResponse
)
def get_all_purchases(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    purchase_status: str | None = Query(default=None),
    supplier_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return purchase_service.get_all_purchases(
        db=db,
        page=page,
        limit=limit,
        search=search,
        purchase_status=purchase_status,
        supplier_id=supplier_id
    )


# STAFF + ADMIN: View Supplier Purchases
@router.get(
    "/supplier/{supplier_id}",
    response_model=list[PurchaseResponse]
)
def get_supplier_purchases(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return purchase_service.get_supplier_purchases(
        db,
        supplier_id
    )


# STAFF + ADMIN: View Single Purchase
@router.get(
    "/{purchase_id}",
    response_model=PurchaseResponse
)
def get_purchase(
    purchase_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return purchase_service.get_purchase(
        db,
        purchase_id
    )


# ADMIN ONLY: Cancel Purchase
@router.post(
    "/{purchase_id}/cancel",
    response_model=PurchaseResponse
)
def cancel_purchase(
    purchase_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    return purchase_service.cancel_purchase(
        db,
        purchase_id
    )
