# app/services/appointment_service.py
# Business logic for creating and managing appointments

from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, BackgroundTasks

from app.models.models import Appointment, Patient, Doctor, User, AppointmentStatus
from app.schemas.schemas import AppointmentCreate, AppointmentStatusUpdate
from app.utils.logger import app_logger
from app.utils.websocket_manager import manager as ws_manager


# ──────────────────────────────────────────────
# Background task: log booking event
# ──────────────────────────────────────────────

def _log_booking(appointment_id: int, patient_name: str, doctor_name: str):
    app_logger.info(
        f"[BG-TASK] Appointment #{appointment_id} booked — "
        f"patient='{patient_name}' doctor='{doctor_name}'"
    )


# ──────────────────────────────────────────────
# Service functions
# ──────────────────────────────────────────────

async def book_appointment(
    db: Session,
    payload: AppointmentCreate,
    current_user: User,
    background_tasks: BackgroundTasks,
) -> Appointment:
    # Ensure patient profile exists
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=400, detail="Patient profile not found")

    # Ensure doctor exists and is available
    doctor = db.query(Doctor).filter(Doctor.id == payload.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    if not doctor.available:
        raise HTTPException(status_code=400, detail="Doctor is not available")

    appointment = Appointment(
        doctor_id=doctor.id,
        patient_id=patient.id,
        appointment_date=payload.appointment_date,
        appointment_time=payload.appointment_time,
        reason=payload.reason,
        status=AppointmentStatus.PENDING,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    # Background task: log the booking
    background_tasks.add_task(
        _log_booking, appointment.id,
        current_user.full_name, doctor.user.full_name
    )

    # WebSocket: notify the doctor in real-time
    await ws_manager.send_to_user(
        doctor.user_id,
        {
            "event": "new_appointment",
            "appointment_id": appointment.id,
            "patient_name": current_user.full_name,
            "date": payload.appointment_date,
            "time": payload.appointment_time,
        },
    )

    app_logger.info(f"Appointment #{appointment.id} created")
    return appointment


def get_appointments(
    db: Session,
    current_user: User,
    status_filter: Optional[AppointmentStatus] = None,
    limit: int = 10,
    offset: int = 0,
):
    """List appointments visible to the current user (role-aware)."""
    from app.models.models import UserRole

    query = db.query(Appointment)

    if current_user.role == UserRole.PATIENT:
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if patient:
            query = query.filter(Appointment.patient_id == patient.id)
    elif current_user.role == UserRole.DOCTOR:
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if doctor:
            query = query.filter(Appointment.doctor_id == doctor.id)
    # ADMIN sees all

    if status_filter:
        query = query.filter(Appointment.status == status_filter)

    total = query.count()
    items = query.order_by(Appointment.created_at.desc()).offset(offset).limit(limit).all()
    return total, items


async def update_appointment_status(
    db: Session,
    appointment_id: int,
    payload: AppointmentStatusUpdate,
    current_user: User,
) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appointment.status = payload.status
    if payload.notes:
        appointment.notes = payload.notes
    db.commit()
    db.refresh(appointment)

    # Notify patient via WebSocket
    patient_user_id = appointment.patient.user_id
    await ws_manager.send_to_user(
        patient_user_id,
        {
            "event": "appointment_status_update",
            "appointment_id": appointment_id,
            "new_status": payload.status,
        },
    )
    app_logger.info(f"Appointment #{appointment_id} status → {payload.status}")
    return appointment
