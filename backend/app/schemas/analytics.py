from pydantic import BaseModel
from datetime import datetime
from typing import Any, List, Optional


class AnalyticsResponse(BaseModel):
    id: Optional[int] = None
    metric_name: str
    metric_value: Any
    generated_on: Optional[datetime] = None

    class Config:
        from_attributes = True


class ForecastResponse(BaseModel):
    id: Optional[int] = None
    skill_name: str
    forecast_month: str
    predicted_demand: float
    generated_on: Optional[datetime] = None

    class Config:
        from_attributes = True


class DashboardSummary(BaseModel):
    total_jobs: int
    total_companies: int
    average_salary: float
    most_demanded_skill: str
    top_industry: str
    top_location: str
    forecasted_top_skill: str
