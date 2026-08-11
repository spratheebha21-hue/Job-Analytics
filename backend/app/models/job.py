from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, Text
from sqlalchemy.sql import func
from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(100), nullable=False, index=True)
    industry = Column(String(100), nullable=False, index=True)
    experience_level = Column(String(50), nullable=False, index=True)
    salary_min = Column(Numeric(12, 2))
    salary_max = Column(Numeric(12, 2))
    skills = Column(Text, nullable=False)
    posting_date = Column(Date, nullable=False, index=True)
    source = Column(String(100))
    created_at = Column(DateTime, server_default=func.now())
