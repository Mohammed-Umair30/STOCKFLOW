
import math

from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.supplier import Supplier
from app.models.product import Product
from app.models.purchase import Purchase

from app.schemas.purchase import PurchaseCreate

from app.repositories import purchase_repository
from app.repositories.stock_movement_repository import (
    create_stock_movement
)


def create_purchase(db: Session, purchase_data: PurchaseCreate):

    try:
        # 1. Validate supplier
        supplier = (
            db.query(Supplier)
            .filter(Supplier.id == purchase_data.supplier_id)
            .first()
        )

        if supplier is None:
            raise HTTPException(
                status_code=404,
                detail="Supplier not found"
            )

        if not supplier.is_active:
            raise HTTPException(
                status_code=400,
                detail="Cannot create purchase for inactive supplier"
            )

        # 2. Prevent duplicate products
        product_ids = [
            item.product_id for item in purchase_data.items
        ]

        if len(product_ids) != len(set(product_ids)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate products are not allowed in one purchase"
            )

        # 3. Retrieve and lock products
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

        # 4. Calculate purchase total
        total_amount = Decimal("0.00")
        purchase_items = []

        for item in purchase_data.items:

            product = products[item.product_id]

            unit_cost = item.unit_cost
            subtotal = unit_cost * item.quantity

            total_amount += subtotal

            purchase_items.append({
                "product_id": product.id,
                "quantity": item.quantity,
                "unit_cost": unit_cost,
                "subtotal": subtotal
            })

        # 5. Create purchase
        purchase = purchase_repository.create_purchase(
            db,
            {
                "supplier_id": supplier.id,
                "status": "RECEIVED",
                "total_amount": total_amount
            }
        )

        # 6. Create purchase items and increase stock
        for item_data in purchase_items:

            product = products[item_data["product_id"]]

            previous_stock = product.stock_quantity
            quantity = item_data["quantity"]

            product.stock_quantity += quantity

            item_data["purchase_id"] = purchase.id

            purchase_repository.create_purchase_item(
                db,
                item_data
            )

            # Record stock movement
            create_stock_movement(
                db,
                {
                    "product_id": product.id,
                    "movement_type": "IN",
                    "quantity": quantity,
                    "previous_stock": previous_stock,
                    "new_stock": product.stock_quantity,
                    "reference": f"PURCHASE-{purchase.id}",
                    "notes": "Stock added from supplier purchase"
                }
            )

        # 7. Commit everything together
        db.commit()
        db.refresh(purchase)

        return purchase

    except Exception:
        db.rollback()
        raise


def get_purchase(db: Session, purchase_id: int):

    purchase = purchase_repository.get_purchase(
        db,
        purchase_id
    )

    if purchase is None:
        raise HTTPException(
            status_code=404,
            detail="Purchase not found"
        )

    return purchase


def get_all_purchases(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    purchase_status: str | None = None,
    supplier_id: int | None = None,
):

    allowed_statuses = {
        "RECEIVED",
        "CANCELLED"
    }

    if purchase_status is not None:
        purchase_status = purchase_status.upper()

        if purchase_status not in allowed_statuses:
            raise HTTPException(
                status_code=422,
                detail="Invalid purchase status"
            )

    purchases, total = purchase_repository.get_all_purchases(
        db=db,
        page=page,
        limit=limit,
        search=search,
        status=purchase_status,
        supplier_id=supplier_id
    )

    return {
        "items": purchases,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": math.ceil(total / limit) if total else 0
    }


def get_supplier_purchases(db: Session, supplier_id: int):

    supplier = (
        db.query(Supplier)
        .filter(Supplier.id == supplier_id)
        .first()
    )

    if supplier is None:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    return purchase_repository.get_supplier_purchases(
        db,
        supplier_id
    )


def cancel_purchase(db: Session, purchase_id: int):

    try:
        purchase = (
            db.query(Purchase)
            .filter(Purchase.id == purchase_id)
            .with_for_update()
            .first()
        )

        if purchase is None:
            raise HTTPException(
                status_code=404,
                detail="Purchase not found"
            )

        if purchase.status == "CANCELLED":
            raise HTTPException(
                status_code=400,
                detail="Purchase is already cancelled"
            )

        if purchase.status != "RECEIVED":
            raise HTTPException(
                status_code=400,
                detail="Only received purchases can be cancelled"
            )

        # 1. Lock all affected products in consistent order
        product_ids = sorted({
            item.product_id for item in purchase.items
        })

        products = {}

        for product_id in product_ids:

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

        # 2. Check stock before reversing purchase
        for item in purchase.items:

            product = products[item.product_id]

            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Cannot cancel purchase. "
                        f"Insufficient current stock for {product.name}"
                    )
                )

        # 3. Restore stock by reversing purchase quantities
        for item in purchase.items:

            product = products[item.product_id]

            previous_stock = product.stock_quantity
            product.stock_quantity -= item.quantity

            create_stock_movement(
                db,
                {
                    "product_id": product.id,
                    "movement_type": "OUT",
                    "quantity": item.quantity,
                    "previous_stock": previous_stock,
                    "new_stock": product.stock_quantity,
                    "reference": f"PURCHASE-CANCEL-{purchase.id}",
                    "notes": "Stock reversed after purchase cancellation"
                }
            )

        # 4. Update purchase status
        purchase.status = "CANCELLED"

        db.commit()
        db.refresh(purchase)

        return purchase

    except Exception:
        db.rollback()
        raise
