# app/main.py
# FastAPI application entry point — registers all routers, middleware, and startup events

import os
import time
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.database.db import Base, engine
from app.utils.logger import app_logger

# Import all routers
from app.routers import auth, doctors, patients, appointments, files, websocket

# ──────────────────────────────────────────────
# Rate limiter (global, keyed by client IP)
# ──────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])


# ──────────────────────────────────────────────
# Lifespan: create DB tables on startup
# ──────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    app_logger.info("Starting up — creating database tables if not present…")
    os.makedirs("uploads", exist_ok=True)
    Base.metadata.create_all(bind=engine)
    app_logger.info("Database ready.")
    yield
    app_logger.info("Shutting down.")


# ──────────────────────────────────────────────
# App instance
# ──────────────────────────────────────────────
app = FastAPI(
    title="Doctor Appointment Booking API",
    description="Full-stack appointment booking system with JWT auth, WebSockets & file uploads.",
    version="1.0.0",
    lifespan=lifespan,
)

# Attach rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ──────────────────────────────────────────────
# CORS — allow Vite dev server and production origin
# ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────
# Request logging middleware
# ──────────────────────────────────────────────
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception as exc:
        app_logger.error(f"Unhandled error: {exc}", exc_info=True)
        return JSONResponse(status_code=500, content={"detail": "Internal server error"})
    elapsed = (time.perf_counter() - start) * 1000
    app_logger.info(
        f"{request.method} {request.url.path} → {response.status_code} ({elapsed:.1f}ms)"
    )
    return response


# ──────────────────────────────────────────────
# Register routers
# ──────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(patients.router)
app.include_router(appointments.router)
app.include_router(files.router)
app.include_router(websocket.router)


# ──────────────────────────────────────────────
# Health check
# ──────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok", "version": "1.0.0"}
