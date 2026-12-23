
from sqlalchemy.orm import Session

from app.models.purchase import Purchase
from app.models.purchase_item import PurchaseItem
from app.models.supplier import Supplier


def create_purchase(db: Session, purchase_data: dict):
    purchase = Purchase(**purchase_data)

    db.add(purchase)
    db.flush()

    return purchase


def create_purchase_item(db: Session, item_data: dict):
    purchase_item = PurchaseItem(**item_data)

    db.add(purchase_item)
    db.flush()

    return purchase_item


def get_purchase(db: Session, purchase_id: int):
    return (
        db.query(Purchase)
        .filter(Purchase.id == purchase_id)
        .first()
    )


def get_all_purchases(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    status: str | None = None,
    supplier_id: int | None = None,
):
    query = db.query(Purchase)

    # Search by supplier name
    if search:
        query = (
            query
            .join(Supplier, Purchase.supplier_id == Supplier.id)
            .filter(
                Supplier.company_name.ilike(
                    f"%{search.strip()}%"
                )
            )
        )

    # Filter by purchase status
    if status:
        query = query.filter(Purchase.status == status)

    # Filter by supplier ID
    if supplier_id is not None:
        query = query.filter(
            Purchase.supplier_id == supplier_id
        )

    # Count filtered purchases
    total = query.count()

    # Apply pagination
    purchases = (
        query
        .order_by(Purchase.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return purchases, total


def get_supplier_purchases(
    db: Session,
    supplier_id: int
):
    return (
        db.query(Purchase)
        .filter(Purchase.supplier_id == supplier_id)
        .order_by(Purchase.created_at.desc())
        .all()
    )
