# app/routers/auth.py
# Authentication endpoints: register and login

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.schemas.schemas import UserRegister, Token, UserOut
from app.services.auth_service import register_user, login_user
from app.utils.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new doctor or patient account."""
    return register_user(db, payload)


@router.post("/login", response_model=Token)
def login(payload: dict, db: Session = Depends(get_db)):
    """Login with email + password, receive a JWT token."""
    return login_user(db, payload["email"], payload["password"])


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's info."""
    return current_user
