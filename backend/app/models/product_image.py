
from typing import TYPE_CHECKING
from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    LargeBinary,
    DateTime,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base

if TYPE_CHECKING:
    from app.models.product import Product


class ProductImage(Base):

    __tablename__ = "product_images"

    __table_args__ = (
        CheckConstraint(
            "image_type IN ('thumbnail', 'full')",
            name="check_product_image_type"
        ),
        CheckConstraint(
            "file_size > 0",
            name="check_image_file_size"
        ),
        UniqueConstraint(
            "product_id",
            "image_type",
            name="unique_product_image_type"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    image_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    image_data: Mapped[bytes] = mapped_column(
        LargeBinary,
        nullable=False
    )

    mime_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    file_size: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    product: Mapped["Product"] = relationship(
        "Product",
        back_populates="images"
    )
