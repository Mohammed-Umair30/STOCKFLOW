
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.product import Product
from app.repositories import product_image_repository


ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_product(db: Session, product_id: int):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )


def validate_image_signature(mime_type: str, image_data: bytes):
    is_valid = False

    if mime_type == "image/jpeg":
        is_valid = image_data.startswith(b"\xff\xd8\xff")

    elif mime_type == "image/png":
        is_valid = image_data.startswith(
            b"\x89PNG\r\n\x1a\n"
        )

    elif mime_type == "image/webp":
        is_valid = (
            len(image_data) >= 12
            and image_data.startswith(b"RIFF")
            and image_data[8:12] == b"WEBP"
        )

    if not is_valid:
        raise HTTPException(
            status_code=415,
            detail="File content does not match the declared image type"
        )


def validate_image(mime_type: str, image_data: bytes):

    if mime_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Only JPEG, PNG and WebP images are allowed"
        )

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Image file cannot be empty"
        )

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size cannot exceed 5 MB"
        )

    validate_image_signature(mime_type, image_data)


def create_product_image(
    db: Session,
    product_id: int,
    image_type: str,
    mime_type: str,
    image_data: bytes
):

    validate_product(db, product_id)

    if image_type not in ["thumbnail", "full"]:
        raise HTTPException(
            status_code=422,
            detail="Image type must be thumbnail or full"
        )

    validate_image(mime_type, image_data)

    existing_image = product_image_repository.get_product_image(
        db,
        product_id,
        image_type
    )

    if existing_image:
        raise HTTPException(
            status_code=409,
            detail=f"{image_type} image already exists for this product"
        )

    image_data_dict = {
        "product_id": product_id,
        "image_type": image_type,
        "image_data": image_data,
        "mime_type": mime_type,
        "file_size": len(image_data)
    }

    try:
        return product_image_repository.create_product_image(
            db,
            image_data_dict
        )

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Image could not be uploaded due to a database conflict"
        )


def get_product_image(
    db: Session,
    product_id: int,
    image_type: str
):

    validate_product(db, product_id)

    image = product_image_repository.get_product_image(
        db,
        product_id,
        image_type
    )

    if image is None:
        raise HTTPException(
            status_code=404,
            detail="Product image not found"
        )

    return image


def get_all_product_images(db: Session, product_id: int):

    validate_product(db, product_id)

    return product_image_repository.get_all_product_images(
        db,
        product_id
    )


def delete_product_image(
    db: Session,
    product_id: int,
    image_type: str
):

    validate_product(db, product_id)

    deleted = product_image_repository.delete_product_image(
        db,
        product_id,
        image_type
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Product image not found"
        )

    return True
