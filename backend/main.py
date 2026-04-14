"""
FastAPI application entry point.
Run: uvicorn backend.main:app --reload
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import Base, engine
from backend.routers import auth_router, applications_router, decisions_router, dashboard_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)

    # Eagerly import predict module to trigger model loading at startup
    from backend.ml import predict  # noqa: F401 — side-effect import loads model
    if predict.is_model_ready():
        print("✓ ML model loaded successfully.")
    else:
        print("⚠  ML model not found. Run backend/ml/train_model.py first.")

    yield
    # Shutdown: nothing to clean up


app = FastAPI(
    title="School Admission Management System",
    description=(
        "A full-stack system for UK higher education admissions with an "
        "ML-powered Random Forest model that scores each application and "
        "predicts Graduate / Enrolled / Dropout outcomes."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(auth_router.router)
app.include_router(applications_router.router)
app.include_router(decisions_router.router)
app.include_router(dashboard_router.router)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------
@app.get("/health", tags=["health"])
def health_check():
    from backend.ml.predict import is_model_ready
    return {"status": "ok", "ml_model_ready": is_model_ready()}
