
from sqlalchemy.orm import Session

from app.models.customer import Customer


def get_customer(
    db: Session,
    customer_id: int
):
    return (
        db.query(Customer)
        .filter(Customer.id == customer_id)
        .first()
    )


def get_customer_by_email(
    db: Session,
    email: str
):
    return (
        db.query(Customer)
        .filter(Customer.email == email)
        .first()
    )


def get_all_customers(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    is_active: bool | None = None,
):
    query = db.query(Customer)

    # Search by name, email or phone
    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            Customer.full_name.ilike(search_term)
            | Customer.email.ilike(search_term)
            | Customer.phone.ilike(search_term)
        )

    # Filter by active / inactive status
    if is_active is not None:
        query = query.filter(
            Customer.is_active == is_active
        )

    # Count filtered records
    total = query.count()

    # Apply pagination
    customers = (
        query
        .order_by(Customer.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return customers, total


def create_customer(
    db: Session,
    customer_data: dict
):
    customer = Customer(**customer_data)

    db.add(customer)
    db.commit()
    db.refresh(customer)

    return customer


def update_customer(
    db: Session,
    customer_id: int,
    update_data: dict
):
    customer = get_customer(db, customer_id)

    if customer is None:
        return None

    for key, value in update_data.items():
        setattr(customer, key, value)

    db.commit()
    db.refresh(customer)

    return customer


def delete_customer(
    db: Session,
    customer_id: int
):
    customer = get_customer(db, customer_id)

    if customer is None:
        return False

    db.delete(customer)
    db.commit()

    return True
