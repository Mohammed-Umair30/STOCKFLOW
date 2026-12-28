
from fastapi import (
    APIRouter,
    Depends,
    Response,
    Request,
    HTTPException,
    status,
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.user import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse,
)

from app.services import auth_service


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# Production cookie configuration
COOKIE_SECURE = True
COOKIE_SAMESITE = "none"
COOKIE_PATH = "/api/v1/auth"
COOKIE_MAX_AGE = 7 * 24 * 60 * 60


def set_refresh_cookie(
    response: Response,
    refresh_token: str,
):
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path=COOKIE_PATH,
        max_age=COOKIE_MAX_AGE,
    )


def delete_refresh_cookie(response: Response):
    response.delete_cookie(
        key="refresh_token",
        path=COOKIE_PATH,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
    )


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    return auth_service.register_user(db, user_data)


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
):
    result = auth_service.login_user(db, login_data)

    set_refresh_cookie(
        response,
        result["refresh_token"],
    )

    return result


@router.post(
    "/refresh",
    response_model=TokenResponse,
)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing",
        )

    result = auth_service.refresh_user_tokens(
        db,
        refresh_token,
    )

    set_refresh_cookie(
        response,
        result["refresh_token"],
    )

    return result


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        auth_service.logout_user(
            db,
            refresh_token,
        )

    delete_refresh_cookie(response)

    return {
        "message": "Successfully logged out"
    }


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user
