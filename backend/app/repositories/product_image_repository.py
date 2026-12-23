
from sqlalchemy.orm import Session

from app.models.product_image import ProductImage


def get_product_image(
    db: Session,
    product_id: int,
    image_type: str
):
    return (
        db.query(ProductImage)
        .filter(
            ProductImage.product_id == product_id,
            ProductImage.image_type == image_type
        )
        .first()
    )


def get_all_product_images(db: Session, product_id: int):
    return (
        db.query(ProductImage)
        .filter(ProductImage.product_id == product_id)
        .all()
    )


def create_product_image(db: Session, image_data: dict):
    image = ProductImage(**image_data)

    db.add(image)
    db.commit()
    db.refresh(image)

    return image


def delete_product_image(
    db: Session,
    product_id: int,
    image_type: str
):
    image = get_product_image(db, product_id, image_type)

    if image is None:
        return False

    db.delete(image)
    db.commit()

    return True
