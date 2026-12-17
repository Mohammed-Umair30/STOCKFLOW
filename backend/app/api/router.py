
from fastapi import APIRouter

from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.supplier import router as supplier_router
from app.api.v1.endpoints.product import router as product_router
from app.api.v1.endpoints.product_image import router as product_image_router
from app.api.v1.endpoints.stock_movement import router as stock_movement_router
from app.api.v1.endpoints.customer import router as customer_router
from app.api.v1.endpoints.order import router as order_router
from app.api.v1.endpoints.purchase import router as purchase_router
from app.api.v1.endpoints.dashboard import router as dashboard_router
from app.models.refresh_token import RefreshToken
from app.api.v1 import auth


api_router = APIRouter()

api_router.include_router(health_router)
api_router.include_router(supplier_router)
api_router.include_router(product_router)
api_router.include_router(product_image_router)
api_router.include_router(stock_movement_router)
api_router.include_router(customer_router)
api_router.include_router(order_router)
api_router.include_router(purchase_router)
api_router.include_router(dashboard_router)
api_router.include_router(auth.router)