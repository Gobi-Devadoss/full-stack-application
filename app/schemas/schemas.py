# app/schemas/schemas.py
# Pydantic v2 schemas for request validation and response serialisation

from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator
from app.models.models import UserRole, AppointmentStatus


# ──────────────────────────────────────────────
# Auth / User schemas
# ──────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.PATIENT


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    role: Optional[str] = None


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# Doctor schemas
# ──────────────────────────────────────────────

class DoctorCreate(BaseModel):
    specialization: str
    qualification: str
    experience_years: int = 0
    bio: Optional[str] = None


class DoctorUpdate(BaseModel):
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    bio: Optional[str] = None
    available: Optional[bool] = None


class DoctorOut(BaseModel):
    id: int
    user_id: int
    specialization: str
    qualification: str
    experience_years: int
    bio: Optional[str]
    available: bool
    user: UserOut

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# Patient schemas
# ──────────────────────────────────────────────

class PatientCreate(BaseModel):
    date_of_birth: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None


class PatientUpdate(BaseModel):
    date_of_birth: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None


class PatientOut(BaseModel):
    id: int
    user_id: int
    date_of_birth: Optional[str]
    blood_group: Optional[str]
    phone: Optional[str]
    user: UserOut

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# Appointment schemas
# ──────────────────────────────────────────────

class AppointmentCreate(BaseModel):
    doctor_id: int
    appointment_date: str   # YYYY-MM-DD
    appointment_time: str   # HH:MM
    reason: Optional[str] = None

    @field_validator("appointment_date")
    @classmethod
    def validate_date(cls, v: str) -> str:
        # Basic format check
        from datetime import date
        try:
            date.fromisoformat(v)
        except ValueError:
            raise ValueError("appointment_date must be YYYY-MM-DD")
        return v


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
    notes: Optional[str] = None


class AppointmentOut(BaseModel):
    id: int
    doctor_id: int
    patient_id: int
    appointment_date: str
    appointment_time: str
    reason: Optional[str]
    status: AppointmentStatus
    notes: Optional[str]
    created_at: datetime
    doctor: DoctorOut
    patient: PatientOut

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# File schemas
# ──────────────────────────────────────────────

class FileOut(BaseModel):
    id: int
    patient_id: int
    filename: str
    original_filename: str
    content_type: Optional[str]
    uploaded_at: datetime

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# Paginated response wrapper
# ──────────────────────────────────────────────

class PaginatedResponse(BaseModel):
    total: int
    limit: int
    offset: int
    items: List
