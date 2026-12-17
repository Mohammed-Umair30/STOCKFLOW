
import math

from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.product import Product
from app.models.order import Order

from app.schemas.order import OrderCreate

from app.repositories import order_repository
from app.repositories.stock_movement_repository import (
    create_stock_movement
)


def create_order(db: Session, order_data: OrderCreate):

    try:
        customer = (
            db.query(Customer)
            .filter(Customer.id == order_data.customer_id)
            .first()
        )

        if customer is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        if not customer.is_active:
            raise HTTPException(
                status_code=400,
                detail="Cannot create order for inactive customer"
            )

        product_ids = [
            item.product_id for item in order_data.items
        ]

        if len(product_ids) != len(set(product_ids)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate products are not allowed in one order"
            )

        products = {}

        for product_id in sorted(product_ids):
            product = (
                db.query(Product)
                .filter(Product.id == product_id)
                .with_for_update()
                .first()
            )

            if product is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {product_id} not found"
                )

            products[product_id] = product

        total_amount = Decimal("0.00")
        order_items = []

        for item in order_data.items:

            product = products[item.product_id]

            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for product: {product.name}"
                )

            unit_price = product.price
            subtotal = unit_price * item.quantity

            total_amount += subtotal

            order_items.append({
                "product_id": product.id,
                "quantity": item.quantity,
                "unit_price": unit_price,
                "subtotal": subtotal
            })

        order = order_repository.create_order(
            db,
            {
                "customer_id": customer.id,
                "status": "CONFIRMED",
                "total_amount": total_amount
            }
        )

        for item_data in order_items:

            product = products[item_data["product_id"]]

            previous_stock = product.stock_quantity
            quantity = item_data["quantity"]

            product.stock_quantity -= quantity

            item_data["order_id"] = order.id

            order_repository.create_order_item(
                db,
                item_data
            )

            create_stock_movement(
                db,
                {
                    "product_id": product.id,
                    "movement_type": "OUT",
                    "quantity": quantity,
                    "previous_stock": previous_stock,
                    "new_stock": product.stock_quantity,
                    "reference": f"ORDER-{order.id}",
                    "notes": "Stock deducted for customer order"
                }
            )

        db.commit()
        db.refresh(order)

        return order

    except Exception:
        db.rollback()
        raise


def get_order(db: Session, order_id: int):

    order = order_repository.get_order(db, order_id)

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order


def get_all_orders(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    order_status: str | None = None,
    customer_id: int | None = None,
):

    allowed_statuses = {
        "PENDING",
        "CONFIRMED",
        "CANCELLED"
    }

    if order_status is not None:
        order_status = order_status.upper()

        if order_status not in allowed_statuses:
            raise HTTPException(
                status_code=422,
                detail="Invalid order status"
            )

    orders, total = order_repository.get_all_orders(
        db=db,
        page=page,
        limit=limit,
        search=search,
        status=order_status,
        customer_id=customer_id
    )

    return {
        "items": orders,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total else 0
    }


def get_customer_orders(db: Session, customer_id: int):

    customer = (
        db.query(Customer)
        .filter(Customer.id == customer_id)
        .first()
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return order_repository.get_customer_orders(
        db,
        customer_id
    )


def cancel_order(db: Session, order_id: int):

    try:
        order = (
            db.query(Order)
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if order is None:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        if order.status == "CANCELLED":
            raise HTTPException(
                status_code=400,
                detail="Order is already cancelled"
            )

        if order.status != "CONFIRMED":
            raise HTTPException(
                status_code=400,
                detail="Only confirmed orders can be cancelled"
            )

        for item in order.items:

            product = (
                db.query(Product)
                .filter(Product.id == item.product_id)
                .with_for_update()
                .first()
            )

            if product is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {item.product_id} not found"
                )

            previous_stock = product.stock_quantity

            product.stock_quantity += item.quantity

            create_stock_movement(
                db,
                {
                    "product_id": product.id,
                    "movement_type": "IN",
                    "quantity": item.quantity,
                    "previous_stock": previous_stock,
                    "new_stock": product.stock_quantity,
                    "reference": f"ORDER-CANCEL-{order.id}",
                    "notes": "Stock restored after order cancellation"
                }
            )

        order.status = "CANCELLED"

        db.commit()
        db.refresh(order)

        return order

    except Exception:
        db.rollback()
        raise
