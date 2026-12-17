
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.product import Product
from app.models.supplier import Supplier
from app.models.customer import Customer
from app.models.order import Order
from app.models.stock_movement import StockMovement
from app.models.purchase import Purchase


def get_total_products(db: Session):
    return db.query(func.count(Product.id)).scalar() or 0


def get_total_suppliers(db: Session):
    return db.query(func.count(Supplier.id)).scalar() or 0


def get_total_customers(db: Session):
    return db.query(func.count(Customer.id)).scalar() or 0


def get_total_inventory_value(db: Session):
    value = (
        db.query(
            func.coalesce(
                func.sum(Product.price * Product.stock_quantity),
                0
            )
        )
        .scalar()
    )

    return value


def get_low_stock_products(db: Session):
    return (
        db.query(Product)
        .filter(
            Product.stock_quantity > 0,
            Product.stock_quantity <= Product.reorder_level
        )
        .order_by(Product.stock_quantity.asc())
        .all()
    )


def get_out_of_stock_products(db: Session):
    return (
        db.query(Product)
        .filter(Product.stock_quantity <= 0)
        .all()
    )


def get_total_sales(db: Session):
    return (
        db.query(
            func.coalesce(func.sum(Order.total_amount), 0)
        )
        .filter(Order.status == "CONFIRMED")
        .scalar()
    )


def get_total_purchases(db: Session):
    return (
        db.query(
            func.coalesce(func.sum(Purchase.total_amount), 0)
        )
        .filter(Purchase.status == "RECEIVED")
        .scalar()
    )


def get_recent_orders(db: Session, limit: int = 5):
    return (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .limit(limit)
        .all()
    )


def get_recent_stock_movements(db: Session, limit: int = 5):
    return (
        db.query(StockMovement)
        .order_by(StockMovement.created_at.desc())
        .limit(limit)
        .all()
    )
