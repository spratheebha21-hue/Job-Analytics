# Job Market Analytics Platform — Project Context Document

## 1. Project Overview

**Application Name:** Job Market Analytics Platform  
**Version:** 1.0.0  
**Purpose:** An analytics platform where administrators manually enter job postings and users analyze market demand trends through interactive dashboards and R-powered analytics.

**Core Business Objective:**  
Provide actionable insights into the Indian job market by tracking skill demand, salary trends, industry growth, location preferences, experience distribution, AI adoption, skill gaps, and future demand forecasting.

---

## 2. Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend | React | 18.x | UI framework |
| Frontend | TypeScript | 5.x | Type-safe development |
| Frontend | Vite | 8.x | Build tool and dev server |
| Frontend | Material UI (MUI) | 5.15.x | Component library |
| Frontend | Recharts | 2.x | Data visualization (charts) |
| Frontend | Axios | 1.x | HTTP client |
| Frontend | React Router DOM | 6.x | Client-side routing |
| Backend | Python | 3.10+ | Server-side language |
| Backend | FastAPI | 0.104.1 | REST API framework |
| Backend | SQLAlchemy | 2.0.23 | ORM and database toolkit |
| Backend | Pydantic | 2.5.2 | Request/response validation |
| Backend | httpx | 0.25.2 | Async HTTP client (R API calls) |
| Backend | passlib + bcrypt | 1.7.4 | Password hashing |
| Analytics | R | 4.0+ | Statistical computing |
| Analytics | Plumber | 1.x | R REST API framework |
| Analytics | dplyr / tidyr / stringr | latest | Data manipulation |
| Analytics | forecast | latest | Time series forecasting (ETS) |
| Database | PostgreSQL | 14+ | Relational database |

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│                  http://localhost:5173                        │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (Axios)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    FASTAPI BACKEND                           │
│                  http://localhost:8000                        │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Auth Routes │  │ Job Routes   │  │ Analytics Routes │   │
│  └──────┬──────┘  └──────┬───────┘  └────────┬─────────┘   │
│         │                │                    │             │
│  ┌──────▼──────────────────▼────────────────────▼────────┐  │
│  │              SERVICE LAYER                            │  │
│  │  AuthService  │  JobService  │  AnalyticsService      │  │
│  └──────┬──────────────┬────────────────┬───────────────┘  │
│         │              │                │                   │
│  ┌──────▼──────────────▼────────────────▼───────────────┐  │
│  │            REPOSITORY LAYER                          │  │
│  │  UserRepo   │   JobRepo    │   AnalyticsRepo         │  │
│  └──────┬──────────────┬────────────────┬───────────────┘  │
└─────────┼──────────────┼────────────────┼───────────────────┘
          │              │                │
          ▼              ▼                │
┌─────────────────────────────┐          │  HTTP (httpx)
│        POSTGRESQL           │          │
│    localhost:5432           │          │
│                             │          ▼
│  ┌───────┐ ┌────────────┐  │  ┌───────────────────────┐
│  │ users │ │    jobs     │  │  │   R PLUMBER API       │
│  └───────┘ └────────────┘  │  │ http://localhost:8787  │
│  ┌──────────────────────┐  │  │                       │
│  │ analytics_results    │  │  │  8 Analytics Modules  │
│  └──────────────────────┘  │  │  (reads jobs table    │
│  ┌──────────────────────┐  │  │   directly via DBI)   │
│  │  forecast_results    │  │  └───────────────────────┘
│  └──────────────────────┘  │
└─────────────────────────────┘
```


---

## 4. Database Schema — Entity Details

### 4.1 `users` — Authentication and Access Control

**Purpose:** Stores user accounts for platform access. Determines what each user can see and do.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-increment identifier |
| username | VARCHAR(100) | UNIQUE, NOT NULL | Login username |
| password | VARCHAR(255) | NOT NULL | Plain or bcrypt-hashed password |
| role | VARCHAR(20) | NOT NULL, CHECK | One of: admin, analyst |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |

**Data lifecycle:**
- **Created:** Pre-seeded via `schema.sql` (2 default users: admin, analyst) or via `POST /api/register`
- **Read:** During login authentication (`POST /api/login`)
- **Updated:** Never (in current version)
- **Deleted:** Never (in current version)

**Role permissions:**

| Role | Create/Edit/Delete Jobs | Run Analytics | View Dashboards | Generate Reports |
|------|------------------------|---------------|-----------------|------------------|
| Admin | ✅ | ✅ | ✅ | ✅ |
| Analyst | ❌ | ❌ | ✅ | ✅ |

---

### 4.2 `jobs` — The Single Source of Truth

**Purpose:** Stores all job posting data. This is the ONLY table directly written to by humans. Every analytics result is derived from this table.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-increment identifier |
| title | VARCHAR(255) | NOT NULL | Job role (e.g., "Data Scientist") |
| company | VARCHAR(255) | NOT NULL | Hiring company (e.g., "TCS", "Infosys") |
| location | VARCHAR(100) | NOT NULL, INDEXED | City (Chennai, Bangalore, Hyderabad, Pune, Delhi, Mumbai) |
| industry | VARCHAR(100) | NOT NULL, INDEXED | Sector (IT, Healthcare, Retail, Insurance, Banking, Manufacturing) |
| experience_level | VARCHAR(50) | NOT NULL, CHECK, INDEXED | One of: Fresher, Junior, Mid, Senior |
| salary_min | NUMERIC(12,2) | NULLABLE | Minimum salary in INR |
| salary_max | NUMERIC(12,2) | NULLABLE | Maximum salary in INR |
| skills | TEXT | NOT NULL | Comma-separated skill list (e.g., "Python, React, AWS") |
| posting_date | DATE | NOT NULL, INDEXED | When the job was originally posted |
| source | VARCHAR(100) | NULLABLE | Where it came from (LinkedIn, Naukri, Indeed, etc.) |
| created_at | TIMESTAMP | DEFAULT NOW() | When record entered the system |

**Data lifecycle:**
- **Created:** Bulk seeded (1000 records via `seed_data.sql`) + Admin creates via Job Management UI
- **Read:** By FastAPI for job listing/filtering + By R for all analytics computations
- **Updated:** Admin edits via Job Management UI
- **Deleted:** Admin deletes via Job Management UI

**Indexes:** location, industry, experience_level, posting_date (optimized for filtering and analytics queries)


---

### 4.3 `analytics_results` — Cached R Analytics Output

**Purpose:** Stores JSON results from R analytics modules. Acts as a cache layer so R doesn't need to run on every page view.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-increment identifier |
| metric_name | VARCHAR(255) | NOT NULL, INDEXED | Analysis type identifier |
| metric_value | JSONB | NOT NULL | Full JSON result from R |
| generated_on | TIMESTAMP | DEFAULT NOW() | When analysis was executed |

**Metric names stored:**
- `trending_skills` — Top 10 skills with counts and monthly trends
- `salary_analysis` — Salary statistics by skill, location, industry, experience
- `industry_analysis` — Industry demand percentages and monthly trends
- `location_analysis` — City rankings, skills per city, growth trends
- `experience_analysis` — Distribution, salary by level, skills by level
- `skill_gap` — Demand vs supply scores, gap categories
- `ai_trends` — AI/ML skill adoption rates and growth

**Data lifecycle:**
- **Created:** Only by system — when admin triggers "Run Analytics", FastAPI calls R, stores returned JSON
- **Read:** By analytics pages (serve cached data instead of calling R again)
- **Updated:** Never (new rows inserted per run; old rows cleaned up beyond 5 per metric)
- **Deleted:** Automatically pruned (keeps latest 5 per metric_name)

**Example stored record:**
```json
{
  "metric_name": "trending_skills",
  "metric_value": {
    "skills": [
      {"skill": "Python", "count": 342, "percentage": 34.2},
      {"skill": "React", "count": 278, "percentage": 27.8}
    ],
    "monthly_trend": [
      {"month": "2026-01", "skill": "Python", "n": 45}
    ]
  }
}
```

---

### 4.4 `forecast_results` — Predicted Future Demand

**Purpose:** Stores time-series predictions for skill demand over the next 3, 6, and 12 months.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-increment identifier |
| skill_name | VARCHAR(100) | NOT NULL, INDEXED | Forecasted skill (Python, React, AWS, etc.) |
| forecast_month | VARCHAR(20) | NOT NULL | Target month (e.g., "2026-11") |
| predicted_demand | NUMERIC(10,2) | NOT NULL | Predicted number of job postings |
| generated_on | TIMESTAMP | DEFAULT NOW() | When forecast was generated |

**Skills forecasted:** Python, React, AWS, Azure, Power BI, AI Engineering

**Data lifecycle:**
- **Created:** Only by system — when admin triggers "Run Forecast", R uses ETS model, FastAPI stores predictions
- **Read:** By Forecasting page to render multi-line prediction charts
- **Updated:** Never (new batch inserted per run)
- **Deleted:** Not automatically pruned (historical forecasts preserved)

**Example stored records (one run produces 72 rows: 6 skills × 12 months):**
```
skill_name: "Python",     forecast_month: "2026-09", predicted_demand: 52.3
skill_name: "Python",     forecast_month: "2026-10", predicted_demand: 55.1
skill_name: "AI Engineering", forecast_month: "2026-09", predicted_demand: 38.7
```


---

## 5. Data Flow — How Tables Interact

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW                                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ADMIN (Human)                                                      │
│    │                                                                │
│    ├── Creates/Edits/Deletes ──→ [jobs] table                       │
│    │                                                                │
│    └── Clicks "Run Analytics" ──→ FastAPI ──→ R Plumber API         │
│                                                  │                  │
│                                                  │ reads            │
│                                                  ▼                  │
│                                            [jobs] table             │
│                                                  │                  │
│                                                  │ computes         │
│                                                  ▼                  │
│                                         Returns JSON to FastAPI     │
│                                                  │                  │
│                                                  │ stores           │
│                                                  ▼                  │
│                                    [analytics_results] table        │
│                                    [forecast_results] table         │
│                                                                     │
│  ANALYST (Human)                                                        │
│    │                                                                │
│    └── Views Dashboard/Charts ──→ FastAPI reads from:               │
│                                     • [jobs] (live summary queries) │
│                                     • [analytics_results] (cached)  │
│                                     • [forecast_results] (cached)   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Key Principle:** The `jobs` table is the single source of truth. All other data is derived from it.

---

## 6. Authentication Flow

```
User enters credentials on Login page
         │
         ▼
React sends POST /api/login {username, password}
         │
         ▼
FastAPI AuthService → UserRepository → PostgreSQL users table
         │
         ├── User not found → 401 Unauthorized
         ├── Password mismatch → 401 Unauthorized
         └── Success → Return {id, username, role, created_at}
                │
                ▼
React stores user object in localStorage + AuthContext
         │
         ▼
All subsequent navigation checks:
  • isAuthenticated (user exists in context)
  • hasRole(['admin']) for restricted pages
  • Sidebar menu filters items by role
```

**No JWT. No session tokens. No cookies.**  
Authentication is database-validated, and the client stores user info locally for role-based UI rendering. Each login re-validates against the database.

---

## 7. R Analytics Modules — Detailed Breakdown

### Module 1: Trending Skills Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /trending-skills` |
| **Input** | `jobs.skills` column (all rows) |
| **Process** | Split comma-separated skills → count occurrences → rank by frequency |
| **Output** | Top 10 skills with count + percentage + monthly trend for top 5 |
| **Chart** | Bar chart (top 10), Line chart (monthly trend) |
| **Business question** | "What technologies are employers asking for most right now?" |

### Module 2: Salary Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /salary-analysis` |
| **Input** | `jobs.salary_min`, `jobs.salary_max`, grouped by skill/location/industry/experience |
| **Process** | Calculate avg, median, min, max; group and rank |
| **Output** | Overall stats + top paying skills/locations/industries + salary by experience |
| **Chart** | Horizontal bar (by skill), Bar (by location), Line (by experience), Bar (by industry) |
| **Business question** | "What should I expect to earn? Which skills/cities pay the most?" |


### Module 3: Location Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /location-analysis` |
| **Input** | `jobs.location`, `jobs.skills`, `jobs.posting_date` |
| **Process** | Count jobs per city, identify top skills per city, track monthly growth |
| **Output** | City rankings + skills-by-location matrix + monthly hiring trend |
| **Chart** | Horizontal bar (city ranking), Progress bars (demand %), Line chart (monthly growth) |
| **Business question** | "Which city has the most opportunities? What skills does each city need?" |

### Module 4: Industry Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /industry-analysis` |
| **Input** | `jobs.industry`, `jobs.experience_level`, `jobs.posting_date` |
| **Process** | Count jobs per industry, calculate percentage share, monthly trends |
| **Output** | Industry breakdown + by-experience matrix + monthly trend |
| **Chart** | Pie chart (breakdown), Progress bars (demand %), Line chart (monthly) |
| **Business question** | "Which industries are hiring the most? Is healthcare growing?" |

### Module 5: Experience Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /experience-analysis` |
| **Input** | `jobs.experience_level`, `jobs.salary_*`, `jobs.skills` |
| **Process** | Distribution count, salary stats per level, top skills per level |
| **Output** | Level distribution + salary ranges + top skills per level + monthly trend |
| **Chart** | Donut chart (distribution), Grouped bar (salary range), Skill lists per level |
| **Business question** | "How many fresher vs senior jobs exist? What do each level need?" |

### Module 6: AI Hiring Trends
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /ai-trends` |
| **Input** | `jobs.skills` filtered for AI-related keywords |
| **Keywords** | AI Engineering, Machine Learning, Data Science, Generative AI, LLM, Deep Learning, NLP, Computer Vision, TensorFlow, PyTorch, Prompt Engineering, RAG, Fine-tuning |
| **Process** | Filter jobs with AI skills → count demand → track adoption rate over time |
| **Output** | AI skill demand + monthly stacked trend + by location + by experience + adoption rate |
| **Chart** | Bar (skill demand), Area chart (monthly stacked), Horizontal bar (by city) |
| **Business question** | "How fast is AI hiring growing? Should I learn GenAI/LLM skills?" |

### Module 7: Skill Gap Analysis
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /skill-gap-analysis` |
| **Input** | `jobs.skills` demand frequency |
| **Process** | Calculate demand percentage per skill → simulate supply score → compute gap |
| **Gap categories** | Critical Gap (>5%), Moderate Gap (2-5%), Slight Gap (0-2%), Surplus (<0%) |
| **Output** | Top 20 skills with demand/supply/gap + critical gaps list |
| **Chart** | Grouped bar (demand vs supply), Bar (gap percentage with color coding) |
| **Business question** | "Which skills have the biggest talent shortage? Where's the opportunity?" |

### Module 8: Demand Forecasting
| Aspect | Detail |
|--------|--------|
| **Endpoint** | `GET /forecast` |
| **Input** | Monthly job count per skill from `jobs` (time series) |
| **Skills forecasted** | Python, React, AWS, Azure, Power BI, AI Engineering |
| **Method** | ETS (Exponential Smoothing State Space) via R `forecast` package |
| **Horizons** | 3 months, 6 months, 12 months |
| **Output** | Per-skill monthly predictions for next 12 months |
| **Chart** | Multi-line chart (all skills), separate 3-month and 6-month views |
| **Business question** | "Which skills will be in high demand 6 months from now?" |
| **Fallback** | If insufficient data (<3 months), uses average + random growth projection |

---

## 8. Frontend Pages and Their Data Sources

| Page | Route | Data Source | Role Required |
|------|-------|-------------|---------------|
| Login | `/login` | `POST /api/login` → users table | None |
| Dashboard | `/dashboard` | Live queries on jobs + cached analytics_results | Any |
| Job Management | `/jobs` | CRUD on jobs table | Admin |
| Trending Skills | `/trending-skills` | analytics_results (metric: trending_skills) | Any |
| Salary Analytics | `/salary-analytics` | analytics_results (metric: salary_analysis) | Any |
| Industry Analytics | `/industry-analytics` | analytics_results (metric: industry_analysis) | Any |
| Location Analytics | `/location-analytics` | analytics_results (metric: location_analysis) | Any |
| Experience Analysis | `/experience-analysis` | analytics_results (metric: experience_analysis) | Any |
| AI Trends | `/ai-trends` | analytics_results (metric: ai_trends) | Any |
| Skill Gap | `/skill-gap` | analytics_results (metric: skill_gap) | Any |
| Forecasting | `/forecasting` | forecast_results table | Any |
| Reports | `/reports` | Any analytics endpoint (download as JSON) | Any |


---

## 9. API Endpoints — Complete Reference

### Authentication APIs

| Method | Endpoint | Purpose | Request Body | Response |
|--------|----------|---------|--------------|----------|
| POST | `/api/login` | Authenticate user | `{username, password}` | User object or 401 |
| POST | `/api/register` | Create new user | `{username, password, role}` | User object or 400 |

### Job Management APIs

| Method | Endpoint | Purpose | Filters/Params |
|--------|----------|---------|----------------|
| GET | `/api/jobs` | List jobs (paginated) | page, page_size, location, industry, experience_level, skill, search, company, date_from, date_to |
| GET | `/api/jobs/{id}` | Get single job | — |
| POST | `/api/jobs` | Create job | Request body with all job fields |
| PUT | `/api/jobs/{id}` | Update job | Partial update body |
| DELETE | `/api/jobs/{id}` | Delete job | — |
| GET | `/api/jobs/filters` | Get filter options | Returns locations, industries, companies, experience_levels |

### Analytics APIs

| Method | Endpoint | Purpose | Triggers R? |
|--------|----------|---------|-------------|
| GET | `/api/analytics/dashboard-summary` | Widget data | No (live DB query) |
| GET | `/api/analytics/trending-skills` | Cached results | Only if no cache |
| GET | `/api/analytics/salary-analysis` | Cached results | Only if no cache |
| GET | `/api/analytics/industry-analysis` | Cached results | Only if no cache |
| GET | `/api/analytics/location-analysis` | Cached results | Only if no cache |
| GET | `/api/analytics/experience-analysis` | Cached results | Only if no cache |
| GET | `/api/analytics/skill-gap` | Cached results | Only if no cache |
| GET | `/api/analytics/ai-trends` | Cached results | Only if no cache |
| GET | `/api/analytics/forecast` | Cached results | Only if no cache |
| POST | `/api/analytics/run-analytics` | Run all 7 R modules | Yes (all endpoints) |
| POST | `/api/analytics/run-forecast` | Run forecasting | Yes (/forecast) |

---

## 10. Project Directory Structure

```
Job Analytics/
├── frontend/                      # React + TypeScript + Vite
│   ├── src/
│   │   ├── api/                   # HTTP client functions
│   │   │   ├── client.ts          # Axios instance (base URL config)
│   │   │   ├── auth.ts            # login()
│   │   │   ├── jobs.ts            # getJobs(), createJob(), updateJob(), deleteJob()
│   │   │   └── analytics.ts       # getDashboardSummary(), getTrendingSkills(), etc.
│   │   ├── components/
│   │   │   ├── common/            # Reusable: StatCard, LoadingSpinner
│   │   │   └── layout/            # Sidebar, Header, MainLayout
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # User state, login/logout, role checks
│   │   ├── pages/                 # One file per route
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── JobManagementPage.tsx
│   │   │   ├── TrendingSkillsPage.tsx
│   │   │   ├── SalaryAnalyticsPage.tsx
│   │   │   ├── IndustryAnalyticsPage.tsx
│   │   │   ├── LocationAnalyticsPage.tsx
│   │   │   ├── ExperienceAnalysisPage.tsx
│   │   │   ├── AITrendsPage.tsx
│   │   │   ├── SkillGapPage.tsx
│   │   │   ├── ForecastingPage.tsx
│   │   │   └── ReportsPage.tsx
│   │   ├── types/
│   │   │   └── index.ts           # All TypeScript interfaces
│   │   ├── utils/
│   │   │   └── format.ts          # formatCurrency(), COLORS array
│   │   ├── App.tsx                # Routes + Theme + AuthProvider
│   │   └── main.tsx               # Entry point
│   ├── vite.config.ts             # Dev server + API proxy
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                       # Python FastAPI (Clean Architecture)
│   ├── app/
│   │   ├── api/routes/
│   │   │   ├── auth.py            # POST /login, /register
│   │   │   ├── jobs.py            # CRUD endpoints
│   │   │   └── analytics.py       # GET analytics + POST run triggers
│   │   ├── core/
│   │   │   ├── config.py          # Settings from .env
│   │   │   ├── database.py        # SQLAlchemy engine + session
│   │   │   └── security.py        # Password hashing/verification
│   │   ├── models/
│   │   │   ├── user.py            # User SQLAlchemy model
│   │   │   ├── job.py             # Job SQLAlchemy model
│   │   │   └── analytics.py       # AnalyticsResult + ForecastResult models
│   │   ├── repositories/
│   │   │   ├── user_repository.py      # DB queries for users
│   │   │   ├── job_repository.py       # DB queries for jobs (filtering, pagination)
│   │   │   └── analytics_repository.py # DB queries for analytics/forecast results
│   │   ├── schemas/
│   │   │   ├── user.py            # Pydantic: UserLogin, UserResponse, UserCreate
│   │   │   ├── job.py             # Pydantic: JobCreate, JobUpdate, JobResponse, JobListResponse
│   │   │   └── analytics.py       # Pydantic: AnalyticsResponse, ForecastResponse, DashboardSummary
│   │   ├── services/
│   │   │   ├── auth_service.py         # Login validation, user creation
│   │   │   ├── job_service.py          # Job CRUD orchestration
│   │   │   └── analytics_service.py    # R API calls + caching logic
│   │   └── main.py                # FastAPI app, CORS, router registration
│   ├── .env                       # DATABASE_URL, R_API_URL, SECRET_KEY
│   └── requirements.txt
│
├── analytics-r/                   # R Plumber API
│   ├── analytics/
│   │   ├── trending_skills.R      # Module 1
│   │   ├── salary_analysis.R      # Module 2
│   │   ├── location_analysis.R    # Module 3
│   │   ├── industry_analysis.R    # Module 4
│   │   ├── experience_analysis.R  # Module 5
│   │   ├── ai_trends.R           # Module 6
│   │   ├── skill_gap.R           # Module 7
│   │   └── forecasting.R         # Module 8
│   ├── config.R                   # PostgreSQL connection helper
│   ├── plumber.R                  # API entry point (route registration)
│   └── install_packages.R         # One-time package installer
│
├── database/
│   ├── schema.sql                 # CREATE TABLE statements + indexes + default users
│   └── seed_data.sql              # Generates 1000 random job records
│
└── docs/
    ├── README.md                  # Setup and running instructions
    └── PROJECT_CONTEXT.md         # This file
```


---

## 11. Design Patterns Used

| Pattern | Where | Purpose |
|---------|-------|---------|
| **Repository Pattern** | `backend/app/repositories/` | Abstracts database access from business logic |
| **Service Pattern** | `backend/app/services/` | Encapsulates business logic, orchestrates repositories |
| **Clean Architecture** | Backend layering | Routes → Services → Repositories → Models (dependency flows inward) |
| **Context Pattern** | `frontend/src/context/AuthContext.tsx` | Global state for authentication without prop drilling |
| **Proxy Pattern** | `vite.config.ts` proxy + AnalyticsService | FastAPI proxies R API calls; Vite proxies API in dev |
| **Cache-Aside** | AnalyticsService | Check cache (DB) first → call R only if miss → store result |
| **Module Pattern** | R analytics/ folder | Each analysis is an independent, self-contained R script |

---

## 12. Deployment Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend (Vite dev) | 5173 | http://localhost:5173 |
| Backend (FastAPI) | 8000 | http://localhost:8000 |
| R Plumber API | 8787 | http://localhost:8787 |
| PostgreSQL | 5432 | localhost:5432 |

---

## 13. Sample Data Characteristics

The seed script generates 1000 job records with:

| Dimension | Values |
|-----------|--------|
| Cities | Chennai, Bangalore, Hyderabad, Pune, Delhi, Mumbai |
| Industries | IT, Healthcare, Retail, Insurance, Banking, Manufacturing |
| Experience | Fresher, Junior, Mid, Senior |
| Companies | 30 companies (TCS, Infosys, Google India, Flipkart, etc.) |
| Skills | 40 skills (Python, React, Java, AWS, AI Engineering, LLM, etc.) |
| Skills per job | 3–6 randomly selected |
| Salary ranges | Fresher: ₹3–7L, Junior: ₹5–12L, Mid: ₹10–20L, Senior: ₹18–40L |
| Date range | Past 12 months from current date |
| Sources | LinkedIn, Naukri, Indeed, Company Website, Referral, Monster |

---

## 14. Key Business Rules

1. **Only admins can write to the jobs table** — Analysts are read-only.
2. **Analytics are on-demand, not real-time** — Admin must explicitly trigger "Run Analytics" to refresh data.
3. **R reads jobs directly** — R connects to PostgreSQL independently (not through FastAPI).
4. **Results are cached** — After analytics run once, pages serve from `analytics_results` table until next run.
5. **Forecasting uses historical data** — Needs at least 3 months of posting_date data for meaningful ETS predictions.
6. **Skills are stored as comma-separated text** — Not normalized. R and queries split on commas at read time.
7. **No JWT/session tokens** — Client stores user object in localStorage; role checks are UI-level (backend doesn't enforce role on every endpoint in current version).

---

## 15. Future Enhancement Opportunities

- Add role-based middleware to backend (enforce permissions server-side)
- Normalize skills into a separate table with many-to-many relationship
- Add background task processing for long-running R analytics
- Implement real-time WebSocket updates when analytics complete
- Add export to PDF/Excel for reports
- Add user management page for admin
- Integrate Prophet for more advanced forecasting
- Add data import from CSV/Excel for bulk job upload
