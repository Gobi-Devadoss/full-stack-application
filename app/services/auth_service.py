# app/services/auth_service.py
# Business logic for authentication: register, login

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.models import User, Doctor, Patient, UserRole
from app.schemas.schemas import UserRegister
from app.utils.auth import hash_password, verify_password, create_access_token
from app.utils.logger import app_logger


def register_user(db: Session, payload: UserRegister) -> User:
    """Create a new user and the corresponding Doctor or Patient profile."""
    # Check duplicate email
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
    )
    db.add(user)
    db.flush()  # get user.id before committing

    # Auto-create role-specific profile
    if payload.role == UserRole.DOCTOR:
        db.add(Doctor(user_id=user.id, specialization="General", qualification="MBBS"))
    else:
        db.add(Patient(user_id=user.id))

    db.commit()
    db.refresh(user)
    app_logger.info(f"New user registered: {user.email} (role={user.role})")
    return user


def login_user(db: Session, email: str, password: str) -> dict:
    """Verify credentials and return a JWT access token."""
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is inactive")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    app_logger.info(f"User logged in: {user.email}")
    return {"access_token": token, "token_type": "bearer"}
