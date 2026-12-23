
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
    CustomerPaginationResponse
)

from app.services import customer_service


router = APIRouter(
    prefix="/customers",
    tags=["Customers"]
)


# STAFF + ADMIN: Create Customer
@router.post(
    "/",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return customer_service.create_customer(
        db,
        customer_data.model_dump()
    )


# STAFF + ADMIN: View All Customers
@router.get(
    "/",
    response_model=CustomerPaginationResponse
)
def get_all_customers(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, min_length=1),
    is_active: bool | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return customer_service.get_all_customers(
        db=db,
        page=page,
        limit=limit,
        search=search,
        is_active=is_active
    )


# STAFF + ADMIN: View Single Customer
@router.get(
    "/{customer_id}",
    response_model=CustomerResponse
)
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return customer_service.get_customer(
        db,
        customer_id
    )


# STAFF + ADMIN: Update Customer
@router.put(
    "/{customer_id}",
    response_model=CustomerResponse
)
def update_customer(
    customer_id: int,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    update_data = customer_data.model_dump(
        exclude_unset=True
    )

    return customer_service.update_customer(
        db,
        customer_id,
        update_data
    )


# ADMIN ONLY: Delete Customer
@router.delete("/{customer_id}")
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    customer_service.delete_customer(
        db,
        customer_id
    )

    return {
        "message": "Customer deleted successfully"
    }
