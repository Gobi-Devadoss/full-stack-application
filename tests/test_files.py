# tests/test_files.py

import io
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database.db import Base, get_db

TEST_DB_URL = "sqlite:///./test_files.db"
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


def _register_login(email, role):
    client.post("/api/auth/register", json={
        "email": email, "password": "pw", "full_name": "U", "role": role,
    })
    r = client.post("/api/auth/login", json={"email": email, "password": "pw"})
    return r.json()["access_token"]


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_patient_can_upload_pdf():
    token = _register_login("fpatient@test.com", "patient")
    pdf_bytes = b"%PDF-1.4 fake pdf content for testing"
    r = client.post(
        "/api/files/upload",
        headers=_auth(token),
        files={"file": ("report.pdf", io.BytesIO(pdf_bytes), "application/pdf")},
    )
    assert r.status_code == 201
    data = r.json()
    assert data["original_filename"] == "report.pdf"
    assert data["content_type"] == "application/pdf"


def test_patient_can_list_files():
    token = _register_login("fpatient2@test.com", "patient")
    # Upload one
    client.post(
        "/api/files/upload",
        headers=_auth(token),
        files={"file": ("img.png", io.BytesIO(b"\x89PNG"), "image/png")},
    )
    r = client.get("/api/files/", headers=_auth(token))
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_doctor_cannot_upload():
    token = _register_login("fdoctor@test.com", "doctor")
    r = client.post(
        "/api/files/upload",
        headers=_auth(token),
        files={"file": ("doc.pdf", io.BytesIO(b"data"), "application/pdf")},
    )
    assert r.status_code == 403


def test_unsupported_file_type_rejected():
    token = _register_login("fpatient3@test.com", "patient")
    r = client.post(
        "/api/files/upload",
        headers=_auth(token),
        files={"file": ("malware.exe", io.BytesIO(b"MZ..."), "application/x-msdownload")},
    )
    assert r.status_code == 415
