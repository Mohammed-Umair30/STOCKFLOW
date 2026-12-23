
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.refresh_token import RefreshToken


def create_refresh_token(
    db: Session,
    user_id: int,
    token_hash: str,
    expires_at: datetime
) -> RefreshToken:

    refresh_token = RefreshToken(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at
    )

    db.add(refresh_token)
    db.flush()
    db.refresh(refresh_token)

    return refresh_token


def get_refresh_token_by_hash(
    db: Session,
    token_hash: str
) -> RefreshToken | None:

    return (
        db.query(RefreshToken)
        .filter(
            RefreshToken.token_hash == token_hash
        )
        .first()
    )


def revoke_refresh_token(
    db: Session,
    refresh_token: RefreshToken
) -> RefreshToken:

    refresh_token.revoked_at = datetime.now().astimezone()

    db.flush()
    db.refresh(refresh_token)

    return refresh_token
