from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import auth, jobs, analytics
from app.core.database import engine, Base

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Job Market Analytics Platform",
    description="API for Job Market Analytics with R-powered analytics",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    return {"message": "Job Market Analytics Platform API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
