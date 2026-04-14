"""
SQLAlchemy ORM models.
"""

from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[str] = mapped_column(String, nullable=False, default="applicant")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    applications: Mapped[list["Application"]] = relationship(
        "Application", back_populates="user", foreign_keys="Application.user_id"
    )
    decisions: Mapped[list["Decision"]] = relationship(
        "Decision", back_populates="admin", foreign_keys="Decision.admin_id"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="user"
    )


class Application(Base):
    __tablename__ = "applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)

    # Personal
    marital_status: Mapped[int] = mapped_column(Integer, nullable=False)
    application_mode: Mapped[int] = mapped_column(Integer, nullable=False)
    application_order: Mapped[int] = mapped_column(Integer, nullable=False)
    course: Mapped[int] = mapped_column(Integer, nullable=False)
    daytime_evening_attendance: Mapped[int] = mapped_column(Integer, nullable=False)
    previous_qualification: Mapped[int] = mapped_column(Integer, nullable=False)
    previous_qualification_grade: Mapped[float] = mapped_column(Float, nullable=False)
    nationality: Mapped[int] = mapped_column(Integer, nullable=False)
    mothers_qualification: Mapped[int] = mapped_column(Integer, nullable=False)
    fathers_qualification: Mapped[int] = mapped_column(Integer, nullable=False)
    mothers_occupation: Mapped[int] = mapped_column(Integer, nullable=False)
    fathers_occupation: Mapped[int] = mapped_column(Integer, nullable=False)
    admission_grade: Mapped[float] = mapped_column(Float, nullable=False)
    displaced: Mapped[int] = mapped_column(Integer, nullable=False)
    educational_special_needs: Mapped[int] = mapped_column(Integer, nullable=False)
    debtor: Mapped[int] = mapped_column(Integer, nullable=False)
    tuition_fees_up_to_date: Mapped[int] = mapped_column(Integer, nullable=False)
    gender: Mapped[int] = mapped_column(Integer, nullable=False)
    scholarship_holder: Mapped[int] = mapped_column(Integer, nullable=False)
    age_at_enrollment: Mapped[int] = mapped_column(Integer, nullable=False)
    international: Mapped[int] = mapped_column(Integer, nullable=False)

    # Semester 1
    curricular_units_1st_sem_credited: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_1st_sem_enrolled: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_1st_sem_evaluations: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_1st_sem_approved: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_1st_sem_grade: Mapped[float] = mapped_column(Float, nullable=False)
    curricular_units_1st_sem_without_evaluations: Mapped[int] = mapped_column(Integer, nullable=False)

    # Semester 2
    curricular_units_2nd_sem_credited: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_2nd_sem_enrolled: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_2nd_sem_evaluations: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_2nd_sem_approved: Mapped[int] = mapped_column(Integer, nullable=False)
    curricular_units_2nd_sem_grade: Mapped[float] = mapped_column(Float, nullable=False)
    curricular_units_2nd_sem_without_evaluations: Mapped[int] = mapped_column(Integer, nullable=False)

    # Economic
    unemployment_rate: Mapped[float] = mapped_column(Float, nullable=False)
    inflation_rate: Mapped[float] = mapped_column(Float, nullable=False)
    gdp: Mapped[float] = mapped_column(Float, nullable=False)

    # Raw semester data entered by the student (preserved for form pre-fill on edit)
    semesters_raw: Mapped[list | None] = mapped_column(JSON, nullable=True)

    status: Mapped[str] = mapped_column(String, nullable=False, default="pending")
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    user: Mapped["User"] = relationship(
        "User", back_populates="applications", foreign_keys=[user_id]
    )
    prediction: Mapped["Prediction"] = relationship(
        "Prediction", back_populates="application", uselist=False
    )
    decision: Mapped["Decision"] = relationship(
        "Decision", back_populates="application", uselist=False
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="application"
    )


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    application_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("applications.id"), unique=True, nullable=False
    )
    predicted_class: Mapped[str] = mapped_column(String, nullable=False)
    probability_graduate: Mapped[float] = mapped_column(Float, nullable=False)
    probability_enrolled: Mapped[float] = mapped_column(Float, nullable=False)
    probability_dropout: Mapped[float] = mapped_column(Float, nullable=False)
    risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_label: Mapped[str] = mapped_column(String, nullable=False)
    top_features: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    application: Mapped["Application"] = relationship(
        "Application", back_populates="prediction"
    )


class Decision(Base):
    __tablename__ = "decisions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    application_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("applications.id"), unique=True, nullable=False
    )
    admin_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    action: Mapped[str] = mapped_column(String, nullable=False)  # accepted | overridden
    final_outcome: Mapped[str] = mapped_column(String, nullable=False)
    notes: Mapped[str | None] = mapped_column(String, nullable=True)
    decided_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    application: Mapped["Application"] = relationship(
        "Application", back_populates="decision"
    )
    admin: Mapped["User"] = relationship(
        "User", back_populates="decisions", foreign_keys=[admin_id]
    )


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    application_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("applications.id"), nullable=False
    )
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    message: Mapped[str] = mapped_column(String, nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    sent_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    application: Mapped["Application"] = relationship(
        "Application", back_populates="notifications"
    )
    user: Mapped["User"] = relationship("User", back_populates="notifications")
