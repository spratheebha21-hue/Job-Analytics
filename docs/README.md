# Job Market Analytics Platform

A full-stack analytics platform for job market demand analysis, built with React, FastAPI, R, and PostgreSQL.

## Architecture

```
React Frontend (Vite + TypeScript + MUI + Recharts)
        |
        V
FastAPI Backend (Python + SQLAlchemy)
        |
   +----+----+
   |         |
   V         V
PostgreSQL   R Analytics API (Plumber)
```

---

## Prerequisites — Software Installation

Install the following software before setting up the project.

### 1. Node.js (v18 or higher)

- Download: https://nodejs.org/en/download
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

### 2. Python (v3.10 or higher)

- Download: https://www.python.org/downloads/
- During installation, check **"Add Python to PATH"**
- Verify installation:
  ```bash
  python --version
  pip --version
  ```

### 3. PostgreSQL (v14 or higher)

- Download: https://www.postgresql.org/download/
- During installation:
  - Set a password for the `postgres` user (remember it for configuration)
  - Keep the default port `5432`
  - Install pgAdmin (optional, included with the installer)
- Verify installation:
  ```bash
  psql --version
  ```
- Make sure PostgreSQL service is running

### 4. R Programming Language (v4.0 or higher)

- Download: https://cran.r-project.org/
  - Windows: https://cran.r-project.org/bin/windows/base/
  - macOS: https://cran.r-project.org/bin/macosx/
  - Linux: `sudo apt install r-base` (Ubuntu/Debian)
- Verify installation:
  ```bash
  Rscript --version
  ```
- Add R to your system PATH if not already added

### 5. Git (optional, for version control)

- Download: https://git-scm.com/downloads

---

## Dependencies

### Frontend (Node.js packages)

| Package              | Version  | Purpose                          |
|----------------------|----------|----------------------------------|
| react                | ^18.x    | UI library                       |
| react-dom            | ^18.x    | React DOM renderer               |
| react-router-dom     | ^6.x     | Client-side routing              |
| typescript           | ^5.x     | Type-safe JavaScript             |
| vite                 | ^5.x     | Build tool and dev server        |
| @vitejs/plugin-react | ^4.x     | React support for Vite           |
| @mui/material        | ^5.15.x  | Material UI component library    |
| @mui/icons-material  | ^5.15.x  | Material UI icons                |
| @emotion/react       | ^11.x    | CSS-in-JS (MUI dependency)       |
| @emotion/styled      | ^11.x    | Styled components (MUI dependency)|
| recharts             | ^2.x     | Charting library                 |
| axios                | ^1.x     | HTTP client                      |

Installed via `npm install` in the `frontend/` directory.

### Backend (Python packages)

| Package          | Version  | Purpose                              |
|------------------|----------|--------------------------------------|
| fastapi          | 0.104.1  | Web framework                        |
| uvicorn          | 0.24.0   | ASGI server                          |
| sqlalchemy       | 2.0.23   | ORM / database toolkit               |
| psycopg2-binary  | 2.9.9    | PostgreSQL driver for Python         |
| pydantic         | 2.5.2    | Data validation and serialization    |
| python-multipart | 0.0.6    | Form data parsing                    |
| httpx            | 0.25.2   | Async HTTP client (calls R API)      |
| passlib[bcrypt]  | 1.7.4    | Password hashing                     |
| python-dotenv    | 1.0.0    | Environment variable management      |

Installed via `pip install -r requirements.txt` in the `backend/` directory.

### R Packages

| Package     | Purpose                                      |
|-------------|----------------------------------------------|
| plumber     | REST API framework for R                     |
| DBI         | Database interface                           |
| RPostgres   | PostgreSQL driver for R                      |
| dplyr       | Data manipulation                            |
| tidyr       | Data tidying                                 |
| stringr     | String operations                            |
| ggplot2     | Visualization (used internally)              |
| forecast    | Time series forecasting (ETS, ARIMA)         |
| jsonlite    | JSON serialization                           |
| tidyverse   | Collection of data science packages          |

Installed via `Rscript install_packages.R` in the `analytics-r/` directory.

### Database

| Software   | Purpose                    |
|------------|----------------------------|
| PostgreSQL | Primary data store         |
| Database   | `job_analytics`            |

---

## Setup Instructions

### Step 1: Database Setup

Open a terminal or pgAdmin and run:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE job_analytics;

# Exit psql
\q

# Run schema (creates tables and indexes)
psql -U postgres -d job_analytics -f database/schema.sql

# Seed 1000 sample job records
psql -U postgres -d job_analytics -f database/seed_data.sql
```

If using pgAdmin, you can also open and execute the SQL files through the Query Tool.

### Step 2: Backend Setup

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Configure the `.env` file** — edit `backend/.env` with your PostgreSQL credentials:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/job_analytics
R_API_URL=http://localhost:8787
SECRET_KEY=job-analytics-platform-secret-key-2024
```

**Start the backend server:**

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### Step 3: R Analytics API Setup

```bash
cd analytics-r

# Install required R packages (run once)
Rscript install_packages.R

# Start the Plumber API
Rscript plumber.R
```

The R API will run on `http://localhost:8787`.

**Note:** On Windows, if `Rscript` is not recognized, add R to your PATH:
- Typical path: `C:\Program Files\R\R-4.x.x\bin`

### Step 4: Frontend Setup

```bash
cd frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## Running the Application

Start all three services in separate terminals:

| Terminal | Command                              | Port  |
|----------|--------------------------------------|-------|
| 1        | `cd backend && uvicorn app.main:app --reload --port 8000` | 8000 |
| 2        | `cd analytics-r && Rscript plumber.R` | 8787 |
| 3        | `cd frontend && npm run dev`          | 5173  |

Then open `http://localhost:5173` in your browser.

---

## Default Login Credentials

| Username | Password    | Role    | Permissions                              |
|----------|------------|---------|------------------------------------------|
| admin    | admin123   | Admin   | Full access: CRUD jobs, run analytics, view dashboards |
| analyst  | analyst123 | Analyst | View analytics, forecasts, generate reports |

---

## API Endpoints

### Authentication
- `POST /api/login` — Login with username and password

### Job Management
- `GET /api/jobs` — List jobs (paginated, filterable)
- `GET /api/jobs/{id}` — Get job by ID
- `POST /api/jobs` — Create a new job
- `PUT /api/jobs/{id}` — Update a job
- `DELETE /api/jobs/{id}` — Delete a job
- `GET /api/jobs/filters` — Get filter options (locations, industries, etc.)

### Analytics
- `GET /api/analytics/dashboard-summary` — Dashboard summary widgets
- `GET /api/analytics/trending-skills` — Top skills analysis
- `GET /api/analytics/salary-analysis` — Salary breakdowns
- `GET /api/analytics/industry-analysis` — Industry demand analysis
- `GET /api/analytics/location-analysis` — City-wise hiring analysis
- `GET /api/analytics/experience-analysis` — Experience level distribution
- `GET /api/analytics/skill-gap` — Skill demand vs supply gap
- `GET /api/analytics/ai-trends` — AI/ML hiring trends
- `GET /api/analytics/forecast` — Demand forecasting results
- `POST /api/analytics/run-analytics` — Trigger all R analytics (Admin only)
- `POST /api/analytics/run-forecast` — Trigger R forecasting (Admin only)

### R Plumber API (internal, port 8787)
- `GET /trending-skills`
- `GET /salary-analysis`
- `GET /industry-analysis`
- `GET /location-analysis`
- `GET /experience-analysis`
- `GET /skill-gap-analysis`
- `GET /ai-trends`
- `GET /forecast`
- `GET /health`

---

## How Analytics Works

1. Admin clicks **"Run Analytics"** on the Dashboard
2. FastAPI backend sends HTTP requests to R Plumber API (port 8787)
3. R connects to PostgreSQL, processes the jobs data, returns JSON
4. FastAPI stores the results in the `analytics_results` table
5. Subsequent page views serve cached results from PostgreSQL (no R call needed)
6. Admin can re-run analytics anytime to refresh the data

---

## Analytics Modules

| # | Module           | Description                                          |
|---|------------------|------------------------------------------------------|
| 1 | Trending Skills  | Top 10 skills by demand with monthly trends          |
| 2 | Salary Analysis  | Average, median, by skill/location/industry/experience |
| 3 | Location Analysis| Top cities, skill demand per city, monthly growth    |
| 4 | Industry Analysis| Industry breakdown, demand percentage, monthly trends|
| 5 | Experience       | Distribution across Fresher/Junior/Mid/Senior        |
| 6 | AI Trends        | AI/ML skill adoption rate and growth                 |
| 7 | Skill Gap        | Demand vs supply gap with severity categories        |
| 8 | Forecasting      | ETS-based 3/6/12 month demand predictions            |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `psql` not found | Add PostgreSQL `bin` folder to system PATH |
| `Rscript` not found | Add R `bin` folder to system PATH |
| Backend can't connect to DB | Check `DATABASE_URL` in `backend/.env` |
| Frontend shows "Network Error" | Ensure backend is running on port 8000 |
| Analytics return errors | Ensure R Plumber API is running on port 8787 |
| R package install fails | Run `Rscript install_packages.R` again or install manually in R console |
| Port already in use | Kill the process using the port or change port in config |

---

## Project Structure

```
Job Analytics/
├── frontend/                  # React TypeScript application
│   ├── src/
│   │   ├── api/               # API client functions
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # StatCard, LoadingSpinner
│   │   │   └── layout/        # Sidebar, Header, MainLayout
│   │   ├── context/           # AuthContext (session management)
│   │   ├── pages/             # All page components
│   │   ├── types/             # TypeScript interfaces
│   │   └── utils/             # Formatters, constants
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── backend/                   # FastAPI Python application
│   ├── app/
│   │   ├── api/routes/        # Route handlers
│   │   ├── core/              # Config, database, security
│   │   ├── models/            # SQLAlchemy models
│   │   ├── repositories/      # Data access layer
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── services/          # Business logic
│   │   └── main.py            # App entry point
│   ├── .env                   # Environment variables
│   └── requirements.txt
├── analytics-r/               # R Plumber analytics API
│   ├── analytics/             # 8 analytics modules
│   ├── config.R               # Database connection config
│   ├── plumber.R              # API entry point
│   └── install_packages.R     # Package installer
├── database/                  # SQL scripts
│   ├── schema.sql             # Table definitions
│   └── seed_data.sql          # 1000 sample records
└── docs/
    └── README.md              # This file
```
