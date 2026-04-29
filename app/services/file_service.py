# app/services/file_service.py
# Handles patient report file uploads and downloads

import os
import uuid
from typing import List

import aiofiles
from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.models.models import UploadedFile, Patient, User
from app.utils.logger import app_logger

ALLOWED_TYPES = {
    "application/pdf", "image/jpeg", "image/png",
    "image/gif", "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


async def upload_file(db: Session, file: UploadFile, current_user: User) -> UploadedFile:
    """Save an uploaded file to disk and record it in the DB."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=400, detail="Patient profile required to upload files")

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported file type")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 10 MB limit")

    # Generate a unique filename to avoid collisions
    ext = os.path.splitext(file.filename)[1]
    stored_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, stored_name)

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    record = UploadedFile(
        patient_id=patient.id,
        filename=stored_name,
        original_filename=file.filename,
        file_path=file_path,
        content_type=file.content_type,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    app_logger.info(f"File uploaded: {file.filename} → {stored_name} (patient_id={patient.id})")
    return record


def get_patient_files(db: Session, current_user: User) -> List[UploadedFile]:
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=400, detail="Patient profile not found")
    return db.query(UploadedFile).filter(UploadedFile.patient_id == patient.id).all()


def get_file_record(db: Session, file_id: int) -> UploadedFile:
    record = db.query(UploadedFile).filter(UploadedFile.id == file_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    return record
