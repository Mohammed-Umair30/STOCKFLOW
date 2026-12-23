
from sqlalchemy.orm import Session

from app.models.product import Product


def get_product(db: Session, product_id: int):
    return db.query(Product).filter(Product.id == product_id).first()


def get_product_by_sku(db: Session, sku: str):
    return db.query(Product).filter(Product.sku == sku).first()


def get_all_products(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    category: str | None = None,
    supplier_id: int | None = None,
    stock_status: str | None = None,
):
    query = db.query(Product)

    # Search by product name or SKU
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            Product.name.ilike(search_term)
            | Product.sku.ilike(search_term)
        )

    # Filter by category
    if category:
        query = query.filter(Product.category == category)

    # Filter by supplier
    if supplier_id is not None:
        query = query.filter(Product.supplier_id == supplier_id)

    # Filter by stock status
    if stock_status == "in_stock":
        query = query.filter(Product.stock_quantity > 0)

    elif stock_status == "low_stock":
        query = query.filter(
            Product.stock_quantity > 0,
            Product.stock_quantity <= Product.reorder_level
        )

    elif stock_status == "out_of_stock":
        query = query.filter(Product.stock_quantity <= 0)

    # Total records after filtering
    total = query.count()

    # Pagination
    products = (
        query
        .order_by(Product.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return products, total


def create_product(db: Session, product_data: dict):
    product = Product(**product_data)

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


def update_product(
    db: Session,
    product_id: int,
    update_data: dict
):
    product = get_product(db, product_id)

    if product is None:
        return None

    for key, value in update_data.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)

    return product


def delete_product(db: Session, product_id: int):
    product = get_product(db, product_id)

    if product is None:
        return False

    db.delete(product)
    db.commit()

    return True
