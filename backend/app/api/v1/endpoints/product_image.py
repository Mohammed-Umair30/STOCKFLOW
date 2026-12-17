
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status
)
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import (
    get_admin_user,
    get_staff_or_admin
)
from app.schemas.product_image import ProductImageResponse
from app.services import product_image_service


router = APIRouter(
    prefix="/products",
    tags=["Product Images"]
)


# Admin Only: Upload Product Image
@router.post(
    "/{product_id}/images",
    response_model=ProductImageResponse,
    status_code=status.HTTP_201_CREATED
)
async def upload_product_image(
    product_id: int,
    image_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    image_data = await file.read(
        product_image_service.MAX_IMAGE_SIZE + 1
    )

    if len(image_data) > product_image_service.MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size cannot exceed 5 MB"
        )

    mime_type = file.content_type or ""

    product_image_service.validate_image(
        mime_type,
        image_data
    )

    return product_image_service.create_product_image(
        db=db,
        product_id=product_id,
        image_type=image_type,
        mime_type=mime_type,
        image_data=image_data
    )


# Staff + Admin: View All Product Images
@router.get(
    "/{product_id}/images",
    response_model=list[ProductImageResponse]
)
def get_product_images(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    return product_image_service.get_all_product_images(
        db,
        product_id
    )


# Staff + Admin: View Individual Product Image
@router.get("/{product_id}/images/{image_type}")
def get_product_image(
    product_id: int,
    image_type: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_staff_or_admin)
):
    image = product_image_service.get_product_image(
        db,
        product_id,
        image_type
    )

    return Response(
        content=image.image_data,
        media_type=image.mime_type
    )


# Admin Only: Delete Product Image
@router.delete("/{product_id}/images/{image_type}")
def delete_product_image(
    product_id: int,
    image_type: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_admin_user)
):
    product_image_service.delete_product_image(
        db,
        product_id,
        image_type
    )

    return {
        "message": f"{image_type} image deleted successfully"
    }
