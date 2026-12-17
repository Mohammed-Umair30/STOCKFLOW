
import math

from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.repositories import customer_repository


def create_customer(
    db: Session,
    customer_data: dict
):
    email = customer_data.get("email")

    if email:
        existing_customer = customer_repository.get_customer_by_email(
            db,
            email
        )

        if existing_customer:
            raise HTTPException(
                status_code=409,
                detail="Customer email already exists"
            )

    try:
        return customer_repository.create_customer(
            db,
            customer_data
        )

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Customer could not be created due to a database conflict"
        )


def get_customer(
    db: Session,
    customer_id: int
):
    customer = customer_repository.get_customer(
        db,
        customer_id
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer


def get_all_customers(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    is_active: bool | None = None,
):
    customers, total = customer_repository.get_all_customers(
        db=db,
        page=page,
        limit=limit,
        search=search,
        is_active=is_active,
    )

    return {
        "items": customers,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total else 0,
    }


def update_customer(
    db: Session,
    customer_id: int,
    update_data: dict
):
    customer = customer_repository.get_customer(
        db,
        customer_id
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if "full_name" in update_data and update_data["full_name"] is None:
        raise HTTPException(
            status_code=422,
            detail="Customer name cannot be null"
        )

    if "email" in update_data and update_data["email"] is not None:
        existing_customer = customer_repository.get_customer_by_email(
            db,
            update_data["email"]
        )

        if existing_customer and existing_customer.id != customer_id:
            raise HTTPException(
                status_code=409,
                detail="Customer email already exists"
            )

    try:
        return customer_repository.update_customer(
            db,
            customer_id,
            update_data
        )

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Customer could not be updated due to a database conflict"
        )


def delete_customer(
    db: Session,
    customer_id: int
):
    customer = customer_repository.get_customer(
        db,
        customer_id
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    try:
        customer_repository.delete_customer(
            db,
            customer_id
        )

        return True

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Customer cannot be deleted due to a database constraint"
        )
