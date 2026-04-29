# app/routers/doctors.py
# Doctor listing, detail, and profile update endpoints

from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import User, UserRole
from app.schemas.schemas import DoctorOut, DoctorUpdate, PaginatedResponse
from app.services.doctor_service import get_doctors, get_doctor_by_id, update_doctor_profile
from app.utils.auth import get_current_user, require_role

router = APIRouter(prefix="/api/doctors", tags=["Doctors"])


@router.get("/", response_model=PaginatedResponse)
def list_doctors(
    search: Optional[str] = Query(None, description="Search by doctor name"),
    specialization: Optional[str] = Query(None, description="Filter by specialization"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),  # auth required
):
    """List all doctors with optional search/filter and pagination."""
    total, doctors = get_doctors(db, search, specialization, limit, offset)
    return PaginatedResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=[DoctorOut.model_validate(d) for d in doctors],
    )


@router.get("/{doctor_id}", response_model=DoctorOut)
def get_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Get a single doctor's details by ID."""
    return get_doctor_by_id(db, doctor_id)


@router.put("/{doctor_id}", response_model=DoctorOut)
def update_doctor(
    doctor_id: int,
    payload: DoctorUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.DOCTOR, UserRole.ADMIN)),
):
    """Update a doctor's profile (doctor or admin only)."""
    return update_doctor_profile(db, doctor_id, payload)
