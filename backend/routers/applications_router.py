"""
Application submission and retrieval endpoints.
"""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from backend.auth import get_current_admin, get_current_user
from backend.database import get_db
from backend.ml.predict import is_model_ready, predict_application
from backend.models import Application, Notification, Prediction, User
from backend.schemas import (
    ApplicationResponse,
    ApplicationSubmitResponse,
    ApplicationSummary,
    ApplicationCreate,
    PaginatedApplications,
)

router = APIRouter(prefix="/applications", tags=["applications"])


def _application_to_feature_dict(app: Application) -> dict:
    """Convert ORM object to flat dict for ML prediction."""
    return {
        "Marital status": app.marital_status,
        "Application mode": app.application_mode,
        "Application order": app.application_order,
        "Course": app.course,
        "Daytime/evening attendance\t": app.daytime_evening_attendance,
        "Previous qualification": app.previous_qualification,
        "Previous qualification (grade)": app.previous_qualification_grade * 2,
        "Nacionality": app.nationality,
        "Mother's qualification": app.mothers_qualification,
        "Father's qualification": app.fathers_qualification,
        "Mother's occupation": app.mothers_occupation,
        "Father's occupation": app.fathers_occupation,
        "Admission grade": app.admission_grade * 2,
        "Displaced": app.displaced,
        "Educational special needs": app.educational_special_needs,
        "Debtor": app.debtor,
        "Tuition fees up to date": app.tuition_fees_up_to_date,
        "Gender": app.gender,
        "Scholarship holder": app.scholarship_holder,
        "Age at enrollment": app.age_at_enrollment,
        "International": app.international,
        "Curricular units 1st sem (credited)": app.curricular_units_1st_sem_credited,
        "Curricular units 1st sem (enrolled)": app.curricular_units_1st_sem_enrolled,
        "Curricular units 1st sem (evaluations)": app.curricular_units_1st_sem_evaluations,
        "Curricular units 1st sem (approved)": app.curricular_units_1st_sem_approved,
        "Curricular units 1st sem (grade)": app.curricular_units_1st_sem_grade / 5,
        "Curricular units 1st sem (without evaluations)": app.curricular_units_1st_sem_without_evaluations,
        "Curricular units 2nd sem (credited)": app.curricular_units_2nd_sem_credited,
        "Curricular units 2nd sem (enrolled)": app.curricular_units_2nd_sem_enrolled,
        "Curricular units 2nd sem (evaluations)": app.curricular_units_2nd_sem_evaluations,
        "Curricular units 2nd sem (approved)": app.curricular_units_2nd_sem_approved,
        "Curricular units 2nd sem (grade)": app.curricular_units_2nd_sem_grade / 5,
        "Curricular units 2nd sem (without evaluations)": app.curricular_units_2nd_sem_without_evaluations,
        "Unemployment rate": app.unemployment_rate,
        "Inflation rate": app.inflation_rate,
        "GDP": app.gdp,
    }


@router.post(
    "/submit",
    response_model=ApplicationSubmitResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_application(
    body: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "applicant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only applicants can submit applications.",
        )
    if not is_model_ready():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML model is not available. Contact administrator.",
        )

    # One application per user
    existing = db.query(Application).filter(Application.user_id == current_user.id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already submitted an application. Please edit your existing application.",
        )

    # Save application
    app = Application(user_id=current_user.id, **body.model_dump())
    db.add(app)
    db.commit()
    db.refresh(app)

    # Run prediction
    try:
        feature_dict = _application_to_feature_dict(app)
        result = predict_application(feature_dict)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(exc)}",
        )

    # Save prediction
    pred = Prediction(
        application_id=app.id,
        predicted_class=result["predicted_class"],
        probability_graduate=result["probabilities"]["Graduate"],
        probability_enrolled=result["probabilities"]["Enrolled"],
        probability_dropout=result["probabilities"]["Dropout"],
        risk_score=result["risk_score"],
        risk_label=result["risk_label"],
        top_features=result["top_features"],
    )
    db.add(pred)

    # Notification for applicant
    notification = Notification(
        application_id=app.id,
        user_id=current_user.id,
        message=(
            f"Your application has been received and scored. "
            f"Predicted outcome: {result['predicted_class']} "
            f"(Risk score: {result['risk_score']}/100). "
            f"An administrator will review your application shortly."
        ),
    )
    db.add(notification)

    try:
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save prediction: {str(exc)}",
        )

    return ApplicationSubmitResponse(
        application_id=app.id,
        prediction=result,
        message="Application submitted successfully.",
    )


@router.get("/my", response_model=list[ApplicationResponse])
def my_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    apps = (
        db.query(Application)
        .options(
            joinedload(Application.prediction),
            joinedload(Application.decision),
            joinedload(Application.notifications),
        )
        .filter(Application.user_id == current_user.id)
        .order_by(Application.submitted_at.desc())
        .all()
    )
    return apps


@router.get("", response_model=PaginatedApplications)
def list_all_applications(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    risk_label: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Application)
        .join(User, Application.user_id == User.id)
        .options(
            joinedload(Application.prediction),
            joinedload(Application.decision),
            joinedload(Application.user),
        )
    )

    if status_filter:
        query = query.filter(Application.status == status_filter)
    if risk_label:
        query = (
            query.join(Prediction, Application.id == Prediction.application_id)
            .filter(Prediction.risk_label == risk_label)
        )

    total = query.count()
    apps = (
        query.order_by(Application.submitted_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = []
    for app in apps:
        items.append(
            ApplicationSummary(
                id=app.id,
                user_id=app.user_id,
                applicant_name=app.user.name if app.user else "Unknown",
                status=app.status,
                submitted_at=app.submitted_at,
                prediction=app.prediction,
                decision=app.decision,
            )
        )

    return PaginatedApplications(
        total=total,
        page=page,
        page_size=page_size,
        items=items,
    )


@router.put("/{application_id}", response_model=ApplicationSubmitResponse)
def update_application(
    application_id: int,
    body: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    if app.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    if app.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending applications can be edited.",
        )
    if not is_model_ready():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML model is not available. Contact administrator.",
        )

    # Update application fields
    for field, value in body.model_dump().items():
        setattr(app, field, value)
    db.commit()
    db.refresh(app)

    # Re-run prediction
    try:
        feature_dict = _application_to_feature_dict(app)
        result = predict_application(feature_dict)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(exc)}",
        )

    # Update or create prediction record
    pred = app.prediction
    if pred:
        pred.predicted_class = result["predicted_class"]
        pred.probability_graduate = result["probabilities"]["Graduate"]
        pred.probability_enrolled = result["probabilities"]["Enrolled"]
        pred.probability_dropout = result["probabilities"]["Dropout"]
        pred.risk_score = result["risk_score"]
        pred.risk_label = result["risk_label"]
        pred.top_features = result["top_features"]
    else:
        pred = Prediction(
            application_id=app.id,
            predicted_class=result["predicted_class"],
            probability_graduate=result["probabilities"]["Graduate"],
            probability_enrolled=result["probabilities"]["Enrolled"],
            probability_dropout=result["probabilities"]["Dropout"],
            risk_score=result["risk_score"],
            risk_label=result["risk_label"],
            top_features=result["top_features"],
        )
        db.add(pred)

    notification = Notification(
        application_id=app.id,
        user_id=current_user.id,
        message=(
            f"Your application has been updated and re-scored. "
            f"Predicted outcome: {result['predicted_class']} "
            f"(Risk score: {result['risk_score']}/100)."
        ),
    )
    db.add(notification)

    try:
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save updated prediction: {str(exc)}",
        )

    return ApplicationSubmitResponse(
        application_id=app.id,
        prediction=result,
        message="Application updated successfully.",
    )


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    if app.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    if app.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending applications can be deleted.",
        )
    db.delete(app)
    db.commit()


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application_detail(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app = (
        db.query(Application)
        .options(
            joinedload(Application.prediction),
            joinedload(Application.decision),
            joinedload(Application.notifications),
            joinedload(Application.user),
        )
        .filter(Application.id == application_id)
        .first()
    )
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

    # Applicants can only view their own
    if current_user.role == "applicant" and app.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    return app
