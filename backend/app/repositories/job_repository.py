from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.job import Job
from app.schemas.job import JobCreate, JobUpdate
from typing import Optional, List, Tuple
from datetime import date


class JobRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(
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
    ) -> Tuple[List[Job], int]:
        query = self.db.query(Job)

        if location:
            query = query.filter(Job.location == location)
        if industry:
            query = query.filter(Job.industry == industry)
        if experience_level:
            query = query.filter(Job.experience_level == experience_level)
        if skill:
            query = query.filter(Job.skills.ilike(f"%{skill}%"))
        if search:
            query = query.filter(
                (Job.title.ilike(f"%{search}%")) | (Job.company.ilike(f"%{search}%"))
            )
        if company:
            query = query.filter(Job.company.ilike(f"%{company}%"))
        if date_from:
            query = query.filter(Job.posting_date >= date_from)
        if date_to:
            query = query.filter(Job.posting_date <= date_to)

        total = query.count()
        jobs = query.order_by(desc(Job.posting_date)).offset((page - 1) * page_size).limit(page_size).all()

        return jobs, total

    def get_by_id(self, job_id: int) -> Optional[Job]:
        return self.db.query(Job).filter(Job.id == job_id).first()

    def create(self, job_data: JobCreate) -> Job:
        job = Job(**job_data.model_dump())
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def update(self, job_id: int, job_data: JobUpdate) -> Optional[Job]:
        job = self.get_by_id(job_id)
        if not job:
            return None
        update_data = job_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(job, key, value)
        self.db.commit()
        self.db.refresh(job)
        return job

    def delete(self, job_id: int) -> bool:
        job = self.get_by_id(job_id)
        if not job:
            return False
        self.db.delete(job)
        self.db.commit()
        return True

    def get_total_count(self) -> int:
        return self.db.query(Job).count()

    def get_unique_companies_count(self) -> int:
        return self.db.query(func.count(func.distinct(Job.company))).scalar()

    def get_average_salary(self) -> float:
        result = self.db.query(func.avg((Job.salary_min + Job.salary_max) / 2)).scalar()
        return float(result) if result else 0.0

    def get_locations(self) -> List[str]:
        results = self.db.query(func.distinct(Job.location)).all()
        return [r[0] for r in results]

    def get_industries(self) -> List[str]:
        results = self.db.query(func.distinct(Job.industry)).all()
        return [r[0] for r in results]

    def get_companies(self) -> List[str]:
        results = self.db.query(func.distinct(Job.company)).order_by(Job.company).all()
        return [r[0] for r in results]
