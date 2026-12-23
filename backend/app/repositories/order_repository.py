
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.customer import Customer


def create_order(db: Session, order_data: dict):
    order = Order(**order_data)

    db.add(order)
    db.flush()

    return order


def create_order_item(db: Session, item_data: dict):
    order_item = OrderItem(**item_data)

    db.add(order_item)
    db.flush()

    return order_item


def get_order(db: Session, order_id: int):
    return (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )


def get_all_orders(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    status: str | None = None,
    customer_id: int | None = None,
):
    query = db.query(Order)

    # Search by customer name
    if search:
        query = (
            query
            .join(Customer, Order.customer_id == Customer.id)
            .filter(Customer.full_name.ilike(f"%{search.strip()}%"))
        )

    # Filter by order status
    if status:
        query = query.filter(Order.status == status)

    # Filter by customer ID
    if customer_id is not None:
        query = query.filter(
            Order.customer_id == customer_id
        )

    # Count filtered orders
    total = query.count()

    # Apply pagination
    orders = (
        query
        .order_by(Order.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return orders, total


def get_customer_orders(
    db: Session,
    customer_id: int
):
    return (
        db.query(Order)
        .filter(Order.customer_id == customer_id)
        .order_by(Order.created_at.desc())
        .all()
    )
