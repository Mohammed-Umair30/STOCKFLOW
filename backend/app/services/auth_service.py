
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    generate_refresh_token,
    hash_refresh_token
)

from app.repositories import (
    user_repository,
    refresh_token_repository
)

from app.schemas.user import UserCreate, UserLogin


def register_user(db: Session, user_data: UserCreate):

    existing_user = user_repository.get_user_by_email(
        db,
        user_data.email
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    try:
        user = user_repository.create_user(
            db,
            {
                "full_name": user_data.full_name,
                "email": user_data.email,
                "hashed_password": hash_password(user_data.password)
            }
        )

        db.commit()
        db.refresh(user)

        return user

    except Exception:
        db.rollback()
        raise


def login_user(db: Session, login_data: UserLogin):

    user = user_repository.get_user_by_email(
        db,
        login_data.email
    )

    if user is None or not verify_password(
        login_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    try:
        access_token = create_access_token(
            user_id=user.id,
            role=user.role
        )

        raw_token, token_hash, expires_at = generate_refresh_token()

        refresh_token_repository.create_refresh_token(
            db,
            user.id,
            token_hash,
            expires_at
        )

        db.commit()

        return {
            "access_token": access_token,
            "refresh_token": raw_token,
            "token_type": "bearer",
            "user": user
        }

    except Exception:
        db.rollback()
        raise


def refresh_user_tokens(db: Session, raw_token: str):

    token_hash = hash_refresh_token(raw_token)

    stored_token = refresh_token_repository.get_refresh_token_by_hash(
        db,
        token_hash
    )

    if stored_token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )

    now = datetime.now(timezone.utc)

    if stored_token.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked"
        )

    expires_at = stored_token.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has expired"
        )

    user = user_repository.get_user_by_id(
        db,
        stored_token.user_id
    )

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is unavailable"
        )

    try:
        stored_token.revoked_at = now

        access_token = create_access_token(
            user_id=user.id,
            role=user.role
        )

        new_raw_token, new_token_hash, new_expires_at = (
            generate_refresh_token()
        )

        refresh_token_repository.create_refresh_token(
            db,
            user.id,
            new_token_hash,
            new_expires_at
        )

        db.commit()

        return {
            "access_token": access_token,
            "refresh_token": new_raw_token,
            "token_type": "bearer",
            "user": user
        }

    except Exception:
        db.rollback()
        raise


def logout_user(db: Session, raw_token: str | None):

    if not raw_token:
        return

    token_hash = hash_refresh_token(raw_token)

    stored_token = refresh_token_repository.get_refresh_token_by_hash(
        db,
        token_hash
    )

    if stored_token is None or stored_token.revoked_at is not None:
        return

    try:
        refresh_token_repository.revoke_refresh_token(
            db,
            stored_token
        )

        db.commit()

    except Exception:
        db.rollback()
        raise
