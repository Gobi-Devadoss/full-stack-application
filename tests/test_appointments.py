# tests/test_appointments.py

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database.db import Base, get_db

TEST_DB_URL = "sqlite:///./test_appt.db"
engine_test = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine_test)
    yield
    Base.metadata.drop_all(bind=engine_test)


# ── helpers ──

def _register(email, role):
    client.post("/api/auth/register", json={
        "email": email, "password": "pass123",
        "full_name": f"Test {role.title()}", "role": role,
    })
    r = client.post("/api/auth/login", json={"email": email, "password": "pass123"})
    return r.json()["access_token"]


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


# ── tests ──

def test_patient_cannot_list_without_token():
    r = client.get("/api/appointments/")
    assert r.status_code == 401


def test_patient_can_book_appointment():
    patient_token = _register("pat@test.com", "patient")
    doctor_token  = _register("doc@test.com", "doctor")

    # Get the doctor's id
    r = client.get("/api/doctors/", headers=_auth(patient_token))
    doctors = r.json()["items"]
    assert len(doctors) > 0
    doc_id = doctors[0]["id"]

    # Book appointment
    r = client.post("/api/appointments/", headers=_auth(patient_token), json={
        "doctor_id": doc_id,
        "appointment_date": "2026-12-01",
        "appointment_time": "10:00",
        "reason": "Routine check-up",
    })
    assert r.status_code == 201
    data = r.json()
    assert data["status"] == "pending"
    assert data["doctor_id"] == doc_id


def test_doctor_cannot_book_appointment():
    doctor_token = _register("doc2@test.com", "doctor")
    r = client.post("/api/appointments/", headers=_auth(doctor_token), json={
        "doctor_id": 1,
        "appointment_date": "2026-12-01",
        "appointment_time": "10:00",
    })
    assert r.status_code == 403


def test_doctor_can_update_status():
    patient_token = _register("pat2@test.com", "patient")
    doctor_token  = _register("doc3@test.com", "doctor")

    # Get doctor id
    docs = client.get("/api/doctors/", headers=_auth(patient_token)).json()["items"]
    doc_id = docs[-1]["id"]

    # Book
    appt = client.post("/api/appointments/", headers=_auth(patient_token), json={
        "doctor_id": doc_id,
        "appointment_date": "2026-12-02",
        "appointment_time": "11:00",
    }).json()

    # Update status to confirmed
    r = client.patch(
        f"/api/appointments/{appt['id']}/status",
        headers=_auth(doctor_token),
        json={"status": "confirmed"},
    )
    assert r.status_code == 200
    assert r.json()["status"] == "confirmed"


def test_invalid_date_rejected():
    patient_token = _register("pat3@test.com", "patient")
    _register("doc4@test.com", "doctor")
    docs = client.get("/api/doctors/", headers=_auth(patient_token)).json()["items"]
    doc_id = docs[-1]["id"]

    r = client.post("/api/appointments/", headers=_auth(patient_token), json={
        "doctor_id": doc_id,
        "appointment_date": "not-a-date",
        "appointment_time": "10:00",
    })
    assert r.status_code == 422
