"""
Admin dashboard statistics endpoint.
"""

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.auth import get_current_admin
from backend.database import get_db
from backend.models import Application, Decision, Prediction, User
from backend.schemas import (
    DashboardStats,
    PredictedClassCounts,
    RiskLabelCounts,
)

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    _admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    total = db.query(func.count(Application.id)).scalar() or 0
    pending = db.query(func.count(Application.id)).filter(Application.status == "pending").scalar() or 0
    accepted = db.query(func.count(Application.id)).filter(Application.status == "accepted").scalar() or 0
    rejected = db.query(func.count(Application.id)).filter(Application.status == "rejected").scalar() or 0

    # Override rate: decisions where action = 'overridden' / total decisions
    total_decisions = db.query(func.count(Decision.id)).scalar() or 0
    overridden = (
        db.query(func.count(Decision.id)).filter(Decision.action == "overridden").scalar() or 0
    )
    override_rate = round((overridden / total_decisions * 100) if total_decisions > 0 else 0.0, 2)

    avg_risk = (
        db.query(func.avg(Prediction.risk_score)).scalar() or 0.0
    )
    avg_risk = round(float(avg_risk), 2)

    # Risk label counts
    high_potential = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.risk_label == "High Potential")
        .scalar() or 0
    )
    needs_review = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.risk_label == "Needs Review")
        .scalar() or 0
    )
    high_risk = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.risk_label == "High Risk")
        .scalar() or 0
    )

    # Predicted class counts
    grad_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.predicted_class == "Graduate")
        .scalar() or 0
    )
    enroll_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.predicted_class == "Enrolled")
        .scalar() or 0
    )
    dropout_count = (
        db.query(func.count(Prediction.id))
        .filter(Prediction.predicted_class == "Dropout")
        .scalar() or 0
    )

    return DashboardStats(
        total_applications=total,
        pending_count=pending,
        accepted_count=accepted,
        rejected_count=rejected,
        override_rate=override_rate,
        average_risk_score=avg_risk,
        risk_label_counts=RiskLabelCounts(
            high_potential=high_potential,
            needs_review=needs_review,
            high_risk=high_risk,
        ),
        predicted_class_counts=PredictedClassCounts(
            graduate=grad_count,
            enrolled=enroll_count,
            dropout=dropout_count,
        ),
    )
