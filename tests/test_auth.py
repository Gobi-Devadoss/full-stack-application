# tests/test_auth.py
# Unit tests for Auth APIs using pytest + httpx TestClient

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database.db import Base, get_db

# ──────────────────────────────────────────────
# In-memory SQLite for testing
# ──────────────────────────────────────────────
TEST_DB_URL = "sqlite:///./test.db"

engine_test = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_db():
    """Create tables before each test, drop after."""
    Base.metadata.create_all(bind=engine_test)
    yield
    Base.metadata.drop_all(bind=engine_test)


client = TestClient(app)


# ──────────────────────────────────────────────
# Helper
# ──────────────────────────────────────────────
def register_and_login(role="patient"):
    email    = f"test_{role}@example.com"
    password = "password123"
    client.post("/api/auth/register", json={
        "email": email, "password": password,
        "full_name": f"Test {role.title()}", "role": role,
    })
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    token = r.json()["access_token"]
    return token, email


# ──────────────────────────────────────────────
# Auth tests
# ──────────────────────────────────────────────

def test_register_patient():
    r = client.post("/api/auth/register", json={
        "email": "patient@test.com",
        "password": "secret123",
        "full_name": "Alice Smith",
        "role": "patient",
    })
    assert r.status_code == 201
    data = r.json()
    assert data["email"] == "patient@test.com"
    assert data["role"] == "patient"


def test_register_duplicate_email():
    payload = {"email": "dup@test.com", "password": "pw", "full_name": "A", "role": "patient"}
    client.post("/api/auth/register", json=payload)
    r = client.post("/api/auth/register", json=payload)
    assert r.status_code == 400


def test_login_success():
    client.post("/api/auth/register", json={
        "email": "login@test.com", "password": "pw123",
        "full_name": "Bob", "role": "patient",
    })
    r = client.post("/api/auth/login", json={"email": "login@test.com", "password": "pw123"})
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_login_wrong_password():
    client.post("/api/auth/register", json={
        "email": "wrong@test.com", "password": "correct",
        "full_name": "C", "role": "patient",
    })
    r = client.post("/api/auth/login", json={"email": "wrong@test.com", "password": "bad"})
    assert r.status_code == 401


def test_me_endpoint():
    token, _ = register_and_login("patient")
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json()["role"] == "patient"


def test_me_without_token():
    r = client.get("/api/auth/me")
    assert r.status_code == 401


# ──────────────────────────────────────────────
# Doctor listing tests
# ──────────────────────────────────────────────

def test_list_doctors_requires_auth():
    r = client.get("/api/doctors/")
    assert r.status_code == 401


def test_list_doctors_authenticated():
    token, _ = register_and_login("patient")
    # Register a doctor so list is non-empty
    register_and_login("doctor")
    r = client.get("/api/doctors/", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert "items" in r.json()
    assert "total" in r.json()
