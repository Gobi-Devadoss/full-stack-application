# app/routers/appointments.py
# Appointment booking, listing, and status-update endpoints

from typing import Optional
from fastapi import APIRouter, Depends, Query, BackgroundTasks
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import User, UserRole, AppointmentStatus
from app.schemas.schemas import AppointmentCreate, AppointmentStatusUpdate, AppointmentOut, PaginatedResponse
from app.services.appointment_service import book_appointment, get_appointments, update_appointment_status
from app.utils.auth import get_current_user, require_role

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.post("/", response_model=AppointmentOut, status_code=201)
async def create_appointment(
    payload: AppointmentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.PATIENT)),
):
    """Book a new appointment (patients only)."""
    return await book_appointment(db, payload, current_user, background_tasks)


@router.get("/", response_model=PaginatedResponse)
def list_appointments(
    status_filter: Optional[AppointmentStatus] = Query(None),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List appointments visible to the current user (role-aware)."""
    total, items = get_appointments(db, current_user, status_filter, limit, offset)
    return PaginatedResponse(
        total=total, limit=limit, offset=offset,
        items=[AppointmentOut.model_validate(a) for a in items],
    )


@router.patch("/{appointment_id}/status", response_model=AppointmentOut)
async def change_status(
    appointment_id: int,
    payload: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.DOCTOR, UserRole.ADMIN)),
):
    """Update appointment status (doctors and admins only)."""
    return await update_appointment_status(db, appointment_id, payload, current_user)
