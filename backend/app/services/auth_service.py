
from sqlalchemy.orm import Session

from app.models.user import User
from app.core.security import (
    verify_password,
    create_access_token
)


def authenticate_user(
    db: Session,
    email: str,
    password: str
):
    user = db.query(User).filter(User.email == email).first()

    if user is None:
        return None

    password_valid = verify_password(
        password,
        user.password_hash
    )

    if not password_valid:
        return None

    return user


def login_user(
    db: Session,
    email: str,
    password: str
):
    user = authenticate_user(db, email, password)

    if user is None:
        return None

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
