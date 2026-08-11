from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional, List


class JobCreate(BaseModel):
    title: str
    company: str
    location: str
    industry: str
    experience_level: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    skills: str
    posting_date: date
    source: Optional[str] = None


class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None
    experience_level: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    skills: Optional[str] = None
    posting_date: Optional[date] = None
    source: Optional[str] = None


class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    industry: str
    experience_level: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    skills: str
    posting_date: date
    source: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    jobs: List[JobResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
