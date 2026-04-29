# app/routers/files.py
# File upload and download endpoints for patient reports

import os
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.models import User, UserRole
from app.schemas.schemas import FileOut
from app.services.file_service import upload_file, get_patient_files, get_file_record
from app.utils.auth import get_current_user, require_role

router = APIRouter(prefix="/api/files", tags=["Files"])


@router.post("/upload", response_model=FileOut, status_code=201)
async def upload_report(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.PATIENT)),
):
    """Upload a patient report (PDF, image, Word doc — max 10 MB)."""
    return await upload_file(db, file, current_user)


@router.get("/", response_model=List[FileOut])
def list_my_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.PATIENT)),
):
    """List all uploaded files for the current patient."""
    return get_patient_files(db, current_user)


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Download a file by its database ID."""
    record = get_file_record(db, file_id)
    if not os.path.exists(record.file_path):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(
        path=record.file_path,
        media_type=record.content_type or "application/octet-stream",
        filename=record.original_filename,
    )
