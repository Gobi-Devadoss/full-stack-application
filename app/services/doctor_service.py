# app/services/doctor_service.py
# Business logic for doctor CRUD and listing with search/filter/pagination

from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException

from app.models.models import Doctor, User
from app.schemas.schemas import DoctorCreate, DoctorUpdate
from app.utils.logger import app_logger


def get_doctors(
    db: Session,
    search: Optional[str] = None,
    specialization: Optional[str] = None,
    limit: int = 10,
    offset: int = 0,
):
    """Return paginated doctor list with optional search and filter."""
    query = db.query(Doctor).join(User)

    if search:
        query = query.filter(User.full_name.ilike(f"%{search}%"))

    if specialization:
        query = query.filter(Doctor.specialization.ilike(f"%{specialization}%"))

    total = query.count()
    doctors = query.offset(offset).limit(limit).all()
    return total, doctors


def get_doctor_by_id(db: Session, doctor_id: int) -> Doctor:
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


def update_doctor_profile(db: Session, doctor_id: int, payload: DoctorUpdate) -> Doctor:
    doctor = get_doctor_by_id(db, doctor_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(doctor, field, value)
    db.commit()
    db.refresh(doctor)
    app_logger.info(f"Doctor profile updated: id={doctor_id}")
    return doctor
