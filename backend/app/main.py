
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.router import api_router
from app.services.admin_bootstrap import ensure_admin_account


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create initial Admin account if it does not exist
    ensure_admin_account()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Production-style Inventory Management System API",
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan
)


# CORS Configuration
ALLOWED_ORIGINS = [
    # Local development
    "http://localhost:5173",
    "http://127.0.0.1:5173",

    # Vercel Production
    "https://stockflow-h1xb.vercel.app",

    # Vercel Preview Deployment
    "https://stockflow-h1xb-git-main-mohammed-umair30.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API Routes
app.include_router(
    api_router,
    prefix="/api/v1"
)


# Root Endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to Inventory Management System",
        "status": "running"
    }
