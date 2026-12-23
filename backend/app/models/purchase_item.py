
from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Integer,
    Numeric
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class PurchaseItem(Base):
    __tablename__ = "purchase_items"

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="check_purchase_item_quantity"
        ),
        CheckConstraint(
            "unit_cost >= 0",
            name="check_purchase_item_unit_cost"
        ),
        CheckConstraint(
            "subtotal >= 0",
            name="check_purchase_item_subtotal"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    purchase_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("purchases.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    product_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("products.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    unit_cost: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    subtotal: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )

    purchase = relationship(
        "Purchase",
        back_populates="items"
    )

    product = relationship("Product")
