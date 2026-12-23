
from sqlalchemy.orm import Session

from app.models.supplier import Supplier


def get_supplier(db: Session, supplier_id: int):
    return db.query(Supplier).filter(
        Supplier.id == supplier_id
    ).first()


def get_all_suppliers(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    is_active: bool | None = None,
):
    query = db.query(Supplier)

    # Search by company name, contact person or email
    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            Supplier.company_name.ilike(search_term)
            | Supplier.contact_person.ilike(search_term)
            | Supplier.email.ilike(search_term)
        )

    # Filter by active status
    if is_active is not None:
        query = query.filter(
            Supplier.is_active == is_active
        )

    # Total records after filtering
    total = query.count()

    # Pagination
    suppliers = (
        query
        .order_by(Supplier.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return suppliers, total


def create_supplier(db: Session, supplier_data: dict):

    supplier = Supplier(**supplier_data)

    db.add(supplier)
    db.commit()
    db.refresh(supplier)

    return supplier


def update_supplier(
    db: Session,
    supplier_id: int,
    update_data: dict
):

    supplier = get_supplier(db, supplier_id)

    if supplier is None:
        return None

    for key, value in update_data.items():
        setattr(supplier, key, value)

    db.commit()
    db.refresh(supplier)

    return supplier


def delete_supplier(db: Session, supplier_id: int):

    supplier = get_supplier(db, supplier_id)

    if supplier is None:
        return False

    db.delete(supplier)
    db.commit()

    return True
