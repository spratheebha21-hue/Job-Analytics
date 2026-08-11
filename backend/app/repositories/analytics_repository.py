from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models.analytics import AnalyticsResult, ForecastResult
from typing import Optional, List, Any


class AnalyticsRepository:
    def __init__(self, db: Session):
        self.db = db

    def save_analytics(self, metric_name: str, metric_value: Any) -> AnalyticsResult:
        result = AnalyticsResult(metric_name=metric_name, metric_value=metric_value)
        self.db.add(result)
        self.db.commit()
        self.db.refresh(result)
        return result

    def get_latest_by_metric(self, metric_name: str) -> Optional[AnalyticsResult]:
        return (
            self.db.query(AnalyticsResult)
            .filter(AnalyticsResult.metric_name == metric_name)
            .order_by(desc(AnalyticsResult.generated_on))
            .first()
        )

    def get_all_latest_metrics(self) -> List[AnalyticsResult]:
        """Get the latest result for each metric name."""
        from sqlalchemy import func

        subquery = (
            self.db.query(
                AnalyticsResult.metric_name,
                func.max(AnalyticsResult.generated_on).label("max_date"),
            )
            .group_by(AnalyticsResult.metric_name)
            .subquery()
        )

        results = (
            self.db.query(AnalyticsResult)
            .join(
                subquery,
                (AnalyticsResult.metric_name == subquery.c.metric_name)
                & (AnalyticsResult.generated_on == subquery.c.max_date),
            )
            .all()
        )
        return results

    def save_forecast(self, skill_name: str, forecast_month: str, predicted_demand: float) -> ForecastResult:
        result = ForecastResult(
            skill_name=skill_name,
            forecast_month=forecast_month,
            predicted_demand=predicted_demand,
        )
        self.db.add(result)
        self.db.commit()
        self.db.refresh(result)
        return result

    def get_forecasts(self, skill_name: Optional[str] = None) -> List[ForecastResult]:
        query = self.db.query(ForecastResult)
        if skill_name:
            query = query.filter(ForecastResult.skill_name == skill_name)
        return query.order_by(desc(ForecastResult.generated_on)).limit(100).all()

    def get_latest_forecasts(self) -> List[ForecastResult]:
        """Get the most recent forecasts."""
        from sqlalchemy import func

        latest_date = self.db.query(func.max(ForecastResult.generated_on)).scalar()
        if not latest_date:
            return []
        return (
            self.db.query(ForecastResult)
            .filter(ForecastResult.generated_on == latest_date)
            .all()
        )

    def clear_old_analytics(self, metric_name: str):
        """Keep only the latest 5 results per metric."""
        results = (
            self.db.query(AnalyticsResult)
            .filter(AnalyticsResult.metric_name == metric_name)
            .order_by(desc(AnalyticsResult.generated_on))
            .offset(5)
            .all()
        )
        for r in results:
            self.db.delete(r)
        self.db.commit()
