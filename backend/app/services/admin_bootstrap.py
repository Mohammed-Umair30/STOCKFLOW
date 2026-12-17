
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.db.database import SessionLocal
from app.models.user import User
from app.repositories import user_repository


def ensure_admin_account():

    db: Session = SessionLocal()

    try:
        admin_email = settings.ADMIN_EMAIL.strip().lower()

        existing_admin = user_repository.get_user_by_email(
            db,
            admin_email
        )

        if existing_admin:

            if existing_admin.role != "admin":
                existing_admin.role = "admin"
                db.commit()
                db.refresh(existing_admin)

                print(
                    f"Admin role assigned to existing account: {admin_email}"
                )

            else:
                print(
                    f"Admin account already exists: {admin_email}"
                )

            return

        admin = User(
            full_name=settings.ADMIN_FULL_NAME,
            email=admin_email,
            hashed_password=hash_password(
                settings.ADMIN_PASSWORD
            ),
            role="admin",
            is_active=True
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print(
            f"Initial Admin account created: {admin_email}"
        )

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
