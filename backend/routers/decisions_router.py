"""
Admin decision endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from backend.auth import get_current_admin
from backend.database import get_db
from backend.models import Application, Decision, Notification, User
from backend.schemas import ApplicationResponse, DecisionCreate

router = APIRouter(prefix="/applications", tags=["decisions"])


@router.post("/{application_id}/decide", response_model=ApplicationResponse)
def make_decision(
    application_id: int,
    body: DecisionCreate,
    admin: User = Depends(get_current_admin),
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

    if app.decision:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A decision has already been recorded for this application.",
        )

    # Determine DB status from action
    new_status = "accepted" if body.action == "accepted" else "rejected"

    # Save decision
    decision = Decision(
        application_id=app.id,
        admin_id=admin.id,
        action=body.action,
        final_outcome=body.final_outcome,
        notes=body.notes,
    )
    db.add(decision)

    # Update application status
    app.status = new_status

    # Notification for the applicant
    action_text = "accepted" if body.action == "accepted" else "reviewed and an outcome recorded"
    notification = Notification(
        application_id=app.id,
        user_id=app.user_id,
        message=(
            f"Your application (ID: {app.id}) has been {action_text}. "
            f"Final outcome: {body.final_outcome}."
            + (f" Admin notes: {body.notes}" if body.notes else "")
        ),
    )
    db.add(notification)

    try:
        db.commit()
        db.refresh(app)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save decision: {str(exc)}",
        )

    # Re-load relationships after commit
    db.refresh(app)
    return app
