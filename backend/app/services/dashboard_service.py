
from sqlalchemy.orm import Session

from app.repositories import dashboard_repository


def get_dashboard_summary(db: Session):
    return {
        "total_products": dashboard_repository.get_total_products(db),
        "total_suppliers": dashboard_repository.get_total_suppliers(db),
        "total_customers": dashboard_repository.get_total_customers(db),
        "total_inventory_value": dashboard_repository.get_total_inventory_value(db),
        "total_sales": dashboard_repository.get_total_sales(db),
        "total_purchases": dashboard_repository.get_total_purchases(db),
        "low_stock_count": len(
            dashboard_repository.get_low_stock_products(db)
        ),
        "out_of_stock_count": len(
            dashboard_repository.get_out_of_stock_products(db)
        ),
    }


def get_low_stock_products(db: Session):
    return dashboard_repository.get_low_stock_products(db)


def get_out_of_stock_products(db: Session):
    return dashboard_repository.get_out_of_stock_products(db)


def get_recent_orders(db: Session, limit: int = 5):
    return dashboard_repository.get_recent_orders(db, limit)


def get_recent_stock_movements(db: Session, limit: int = 5):
    return dashboard_repository.get_recent_stock_movements(db, limit)
