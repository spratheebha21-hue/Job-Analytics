import math
from sqlalchemy.orm import Session
from app.repositories.job_repository import JobRepository
from app.schemas.job import JobCreate, JobUpdate, JobResponse, JobListResponse
from typing import Optional
from datetime import date


class JobService:
    def __init__(self, db: Session):
        self.repo = JobRepository(db)

    def get_jobs(
        self,
        page: int = 1,
        page_size: int = 20,
        location: Optional[str] = None,
        industry: Optional[str] = None,
        experience_level: Optional[str] = None,
        skill: Optional[str] = None,
        search: Optional[str] = None,
        company: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None,
    ) -> JobListResponse:
        jobs, total = self.repo.get_all(
            page=page,
            page_size=page_size,
            location=location,
            industry=industry,
            experience_level=experience_level,
            skill=skill,
            search=search,
            company=company,
            date_from=date_from,
            date_to=date_to,
        )
        total_pages = math.ceil(total / page_size) if total > 0 else 1
        return JobListResponse(
            jobs=[JobResponse.model_validate(j) for j in jobs],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_job(self, job_id: int) -> Optional[JobResponse]:
        job = self.repo.get_by_id(job_id)
        if not job:
            return None
        return JobResponse.model_validate(job)

    def create_job(self, job_data: JobCreate) -> JobResponse:
        job = self.repo.create(job_data)
        return JobResponse.model_validate(job)

    def update_job(self, job_id: int, job_data: JobUpdate) -> Optional[JobResponse]:
        job = self.repo.update(job_id, job_data)
        if not job:
            return None
        return JobResponse.model_validate(job)

    def delete_job(self, job_id: int) -> bool:
        return self.repo.delete(job_id)

    def get_filters(self) -> dict:
        return {
            "locations": self.repo.get_locations(),
            "industries": self.repo.get_industries(),
            "companies": self.repo.get_companies(),
            "experience_levels": ["Fresher", "Junior", "Mid", "Senior"],
        }
