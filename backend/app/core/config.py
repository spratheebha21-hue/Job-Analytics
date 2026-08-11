import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/job_analytics")
    R_API_URL: str = os.getenv("R_API_URL", "http://localhost:8787")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "job-analytics-platform-secret-key-2024")


settings = Settings()
