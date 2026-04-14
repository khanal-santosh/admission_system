# School Admission Management System

A full-stack web application for UK higher education admissions with an ML-powered Random Forest model that scores each application and predicts whether an applicant will **Graduate**, remain **Enrolled**, or **Drop Out**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Recharts |
| Backend | FastAPI (Python 3.10+) |
| Database | PostgreSQL |
| ML Model | scikit-learn Random Forest |

---
Log in with admin@uwsadmission.ac.uk / Admin@1234
## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

---

## Setup Instructions

### 1. Create PostgreSQL Database

```sql
CREATE DATABASE school_admission_db;
```

### 2. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Download the UCI Dataset

Download the **UCI Student Dropout and Academic Success** dataset from:
https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success

Place the CSV file at:
```
backend/ml/dataset.csv
```

### 4. Train the ML Model

```bash
# From the project root (admission_system/)
python -m backend.ml.train_model
```

This generates:
- `backend/ml/model.joblib` — trained pipeline (scaler + Random Forest)
- `backend/ml/feature_names.json` — ordered feature list

### 5. Start the FastAPI Backend

```bash
# From the project root (admission_system/)
uvicorn backend.main:app --reload
```

Backend runs at: http://localhost:8000
Interactive docs: http://localhost:8000/docs

### 6. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 7. Start the Frontend

```bash
cd frontend
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Creating an Admin User

After starting the backend, run this SQL to promote a registered user to admin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Or insert an admin directly (use a bcrypt-hashed password):

```sql
INSERT INTO users (name, email, hashed_password, role)
VALUES (
  'Admin User',
  'admin@example.com',
  '$2b$12$<your_bcrypt_hash>',
  'admin'
);
```

To generate a bcrypt hash in Python:
```python
from passlib.context import CryptContext
ctx = CryptContext(schemes=["bcrypt"])
print(ctx.hash("yourpassword"))
```

---

## Environment Variables (optional)

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/school_admission_db
SECRET_KEY=change_this_to_a_long_random_string
```

---

## API Endpoint Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new applicant |
| POST | `/auth/login` | Login, returns JWT |

### Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/applications/submit` | Applicant | Submit application + get ML prediction |
| GET | `/applications/my` | Applicant | View own applications |
| GET | `/applications` | Admin | List all applications (paginated, filterable) |
| GET | `/applications/{id}` | Any | Get single application detail |

### Decisions
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/applications/{id}/decide` | Admin | Accept or override an application |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard/stats` | Admin | Aggregate statistics |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Returns `{"status": "ok", "ml_model_ready": true}` |

---

## ML Model Details

- **Algorithm**: Random Forest Classifier
- **Parameters**: `n_estimators=200`, `max_depth=None`, `min_samples_split=2`, `class_weight=balanced`
- **Classes**: Graduate (0), Enrolled (1), Dropout (2)
- **Risk Score**: Composite score 0–100 where Graduate=100 and Dropout=0
- **Risk Labels**: High Potential (Graduate) | Needs Review (Enrolled) | High Risk (Dropout)

---

## User Roles

| Role | Capabilities |
|------|-------------|
| `applicant` | Register, submit application, view own applications and status |
| `admin` | View all applications, see ML predictions, make accept/override decisions, view dashboard stats |
