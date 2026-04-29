# app/routers/patients.py
# Patient listing and profile endpoints

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import User, UserRole, Patient
from app.schemas.schemas import PatientOut, PatientUpdate, PaginatedResponse
from app.utils.auth import get_current_user, require_role

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.get("/", response_model=PaginatedResponse)
def list_patients(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.DOCTOR, UserRole.ADMIN)),
):
    """List all patients (doctors and admins only)."""
    query = db.query(Patient)
    total = query.count()
    patients = query.offset(offset).limit(limit).all()
    return PaginatedResponse(
        total=total, limit=limit, offset=offset,
        items=[PatientOut.model_validate(p) for p in patients],
    )


@router.get("/me", response_model=PatientOut)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the current patient's profile."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Patient profile not found")
    return patient


@router.put("/me", response_model=PatientOut)
def update_my_profile(
    payload: PatientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update the current patient's profile."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Patient profile not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)
    db.commit()
    db.refresh(patient)
    return patient
