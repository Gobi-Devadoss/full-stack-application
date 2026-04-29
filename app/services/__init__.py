from app.services.auth_service import register_user, login_user
from app.services.doctor_service import get_doctors, get_doctor_by_id, update_doctor_profile
from app.services.appointment_service import (
    book_appointment, get_appointments, update_appointment_status
)
from app.services.file_service import upload_file, get_patient_files, get_file_record
