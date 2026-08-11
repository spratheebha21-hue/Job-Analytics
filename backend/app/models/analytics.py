from sqlalchemy import Column, Integer, String, Numeric, DateTime
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from app.core.database import Base


class AnalyticsResult(Base):
    __tablename__ = "analytics_results"

    id = Column(Integer, primary_key=True, index=True)
    metric_name = Column(String(255), nullable=False, index=True)
    metric_value = Column(JSONB, nullable=False)
    generated_on = Column(DateTime, server_default=func.now())


class ForecastResult(Base):
    __tablename__ = "forecast_results"

    id = Column(Integer, primary_key=True, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    forecast_month = Column(String(20), nullable=False)
    predicted_demand = Column(Numeric(10, 2), nullable=False)
    generated_on = Column(DateTime, server_default=func.now())
