"""
Pydantic schemas for request/response validation.
"""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, EmailStr, Field


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="applicant")


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ---------------------------------------------------------------------------
# Application
# ---------------------------------------------------------------------------

class ApplicationCreate(BaseModel):
    marital_status: int = Field(..., ge=0, le=6)
    application_mode: int = Field(..., ge=1, le=57)
    application_order: int = Field(..., ge=0, le=9)
    course: int = Field(..., ge=1)
    daytime_evening_attendance: int = Field(..., ge=0, le=1)
    previous_qualification: int = Field(..., ge=1)
    previous_qualification_grade: float = Field(..., ge=0.0, le=100.0)
    nationality: int = Field(..., ge=1)
    mothers_qualification: int = Field(..., ge=1)
    fathers_qualification: int = Field(..., ge=1)
    mothers_occupation: int = Field(..., ge=0)
    fathers_occupation: int = Field(..., ge=0)
    admission_grade: float = Field(..., ge=0.0, le=100.0)
    displaced: int = Field(..., ge=0, le=1)
    educational_special_needs: int = Field(..., ge=0, le=1)
    debtor: int = Field(..., ge=0, le=1)
    tuition_fees_up_to_date: int = Field(..., ge=0, le=1)
    gender: int = Field(..., ge=0, le=1)
    scholarship_holder: int = Field(..., ge=0, le=1)
    age_at_enrollment: int = Field(..., ge=15, le=70)
    international: int = Field(..., ge=0, le=1)
    curricular_units_1st_sem_credited: int = Field(..., ge=0)
    curricular_units_1st_sem_enrolled: int = Field(..., ge=0)
    curricular_units_1st_sem_evaluations: int = Field(..., ge=0)
    curricular_units_1st_sem_approved: int = Field(..., ge=0)
    curricular_units_1st_sem_grade: float = Field(..., ge=0.0, le=100.0)
    curricular_units_1st_sem_without_evaluations: int = Field(..., ge=0)
    curricular_units_2nd_sem_credited: int = Field(..., ge=0)
    curricular_units_2nd_sem_enrolled: int = Field(..., ge=0)
    curricular_units_2nd_sem_evaluations: int = Field(..., ge=0)
    curricular_units_2nd_sem_approved: int = Field(..., ge=0)
    curricular_units_2nd_sem_grade: float = Field(..., ge=0.0, le=100.0)
    curricular_units_2nd_sem_without_evaluations: int = Field(..., ge=0)
    unemployment_rate: float = Field(..., ge=-5.0, le=25.0)
    inflation_rate: float = Field(..., ge=-5.0, le=15.0)
    gdp: float = Field(..., ge=-10.0, le=10.0)
    semesters_raw: Optional[Any] = None  # stores semesters + display labels as a dict


class PredictionResponse(BaseModel):
    id: int
    application_id: int
    predicted_class: str
    probability_graduate: float
    probability_enrolled: float
    probability_dropout: float
    risk_score: int
    risk_label: str
    top_features: list[dict[str, Any]]
    created_at: datetime

    model_config = {"from_attributes": True}


class DecisionCreate(BaseModel):
    action: str = Field(..., pattern="^(accepted|overridden)$")
    final_outcome: str = Field(..., pattern="^(Graduate|Enrolled|Dropout)$")
    notes: Optional[str] = Field(default=None, max_length=1000)


class DecisionResponse(BaseModel):
    id: int
    application_id: int
    admin_id: int
    action: str
    final_outcome: str
    notes: Optional[str]
    decided_at: datetime

    model_config = {"from_attributes": True}


class NotificationResponse(BaseModel):
    id: int
    application_id: int
    user_id: int
    message: str
    is_read: bool
    sent_at: datetime

    model_config = {"from_attributes": True}


class ApplicationResponse(BaseModel):
    id: int
    user_id: int
    marital_status: int
    application_mode: int
    application_order: int
    course: int
    daytime_evening_attendance: int
    previous_qualification: int
    previous_qualification_grade: float
    nationality: int
    mothers_qualification: int
    fathers_qualification: int
    mothers_occupation: int
    fathers_occupation: int
    admission_grade: float
    displaced: int
    educational_special_needs: int
    debtor: int
    tuition_fees_up_to_date: int
    gender: int
    scholarship_holder: int
    age_at_enrollment: int
    international: int
    curricular_units_1st_sem_credited: int
    curricular_units_1st_sem_enrolled: int
    curricular_units_1st_sem_evaluations: int
    curricular_units_1st_sem_approved: int
    curricular_units_1st_sem_grade: float
    curricular_units_1st_sem_without_evaluations: int
    curricular_units_2nd_sem_credited: int
    curricular_units_2nd_sem_enrolled: int
    curricular_units_2nd_sem_evaluations: int
    curricular_units_2nd_sem_approved: int
    curricular_units_2nd_sem_grade: float
    curricular_units_2nd_sem_without_evaluations: int
    unemployment_rate: float
    inflation_rate: float
    gdp: float
    semesters_raw: Optional[Any] = None
    status: str
    submitted_at: datetime
    prediction: Optional[PredictionResponse] = None
    decision: Optional[DecisionResponse] = None
    notifications: list[NotificationResponse] = []

    model_config = {"from_attributes": True}


class ApplicationSummary(BaseModel):
    id: int
    user_id: int
    applicant_name: str
    status: str
    submitted_at: datetime
    prediction: Optional[PredictionResponse] = None
    decision: Optional[DecisionResponse] = None

    model_config = {"from_attributes": True}


class ApplicationSubmitResponse(BaseModel):
    application_id: int
    prediction: dict[str, Any]
    message: str


class PaginatedApplications(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[ApplicationSummary]


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------

class RiskLabelCounts(BaseModel):
    high_potential: int
    needs_review: int
    high_risk: int


class PredictedClassCounts(BaseModel):
    graduate: int
    enrolled: int
    dropout: int


class DashboardStats(BaseModel):
    total_applications: int
    pending_count: int
    accepted_count: int
    rejected_count: int
    override_rate: float
    average_risk_score: float
    risk_label_counts: RiskLabelCounts
    predicted_class_counts: PredictedClassCounts
