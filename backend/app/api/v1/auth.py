
from fastapi import (
    APIRouter,
    Depends,
    Response,
    Request,
    HTTPException,
    status
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.user import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse
)

from app.services import auth_service


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    return auth_service.register_user(db, user_data)


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db)
):
    result = auth_service.login_user(db, login_data)

    response.set_cookie(
        key="refresh_token",
        value=result["refresh_token"],
        httponly=True,
        secure=False,
        samesite="lax",
        path="/api/v1/auth",
        max_age=7 * 24 * 60 * 60
    )

    return result


@router.post(
    "/refresh",
    response_model=TokenResponse
)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing"
        )

    result = auth_service.refresh_user_tokens(
        db,
        refresh_token
    )

    response.set_cookie(
        key="refresh_token",
        value=result["refresh_token"],
        httponly=True,
        secure=False,
        samesite="lax",
        path="/api/v1/auth",
        max_age=7 * 24 * 60 * 60
    )

    return result


@router.post(
    "/logout"
)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    refresh_token = request.cookies.get("refresh_token")

    auth_service.logout_user(
        db,
        refresh_token
    )

    response.delete_cookie(
        key="refresh_token",
        path="/api/v1/auth",
        httponly=True,
        secure=False,
        samesite="lax"
    )

    return {
        "message": "Successfully logged out"
    }


@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user
