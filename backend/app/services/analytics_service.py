import httpx
from sqlalchemy.orm import Session
from app.repositories.analytics_repository import AnalyticsRepository
from app.repositories.job_repository import JobRepository
from app.core.config import settings
from typing import Any, Optional


class AnalyticsService:
    def __init__(self, db: Session):
        self.analytics_repo = AnalyticsRepository(db)
        self.job_repo = JobRepository(db)
        self.r_api_url = settings.R_API_URL

    async def _call_r_api(self, endpoint: str) -> Any:
        """Call R Plumber API endpoint."""
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.get(f"{self.r_api_url}/{endpoint}")
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            raise Exception(f"R API call failed: {str(e)}")

    async def get_trending_skills(self) -> Any:
        """Get trending skills analysis."""
        cached = self.analytics_repo.get_latest_by_metric("trending_skills")
        if cached:
            return cached.metric_value
        return await self.run_trending_skills()

    async def run_trending_skills(self) -> Any:
        """Run trending skills analysis via R API."""
        result = await self._call_r_api("trending-skills")
        self.analytics_repo.save_analytics("trending_skills", result)
        return result

    async def get_salary_analysis(self) -> Any:
        """Get salary analysis."""
        cached = self.analytics_repo.get_latest_by_metric("salary_analysis")
        if cached:
            return cached.metric_value
        return await self.run_salary_analysis()

    async def run_salary_analysis(self) -> Any:
        """Run salary analysis via R API."""
        result = await self._call_r_api("salary-analysis")
        self.analytics_repo.save_analytics("salary_analysis", result)
        return result

    async def get_industry_analysis(self) -> Any:
        """Get industry analysis."""
        cached = self.analytics_repo.get_latest_by_metric("industry_analysis")
        if cached:
            return cached.metric_value
        return await self.run_industry_analysis()

    async def run_industry_analysis(self) -> Any:
        """Run industry analysis via R API."""
        result = await self._call_r_api("industry-analysis")
        self.analytics_repo.save_analytics("industry_analysis", result)
        return result

    async def get_location_analysis(self) -> Any:
        """Get location analysis."""
        cached = self.analytics_repo.get_latest_by_metric("location_analysis")
        if cached:
            return cached.metric_value
        return await self.run_location_analysis()

    async def run_location_analysis(self) -> Any:
        """Run location analysis via R API."""
        result = await self._call_r_api("location-analysis")
        self.analytics_repo.save_analytics("location_analysis", result)
        return result

    async def get_experience_analysis(self) -> Any:
        """Get experience analysis."""
        cached = self.analytics_repo.get_latest_by_metric("experience_analysis")
        if cached:
            return cached.metric_value
        return await self.run_experience_analysis()

    async def run_experience_analysis(self) -> Any:
        """Run experience analysis via R API."""
        result = await self._call_r_api("experience-analysis")
        self.analytics_repo.save_analytics("experience_analysis", result)
        return result

    async def get_skill_gap(self) -> Any:
        """Get skill gap analysis."""
        cached = self.analytics_repo.get_latest_by_metric("skill_gap")
        if cached:
            return cached.metric_value
        return await self.run_skill_gap()

    async def run_skill_gap(self) -> Any:
        """Run skill gap analysis via R API."""
        result = await self._call_r_api("skill-gap-analysis")
        self.analytics_repo.save_analytics("skill_gap", result)
        return result

    async def get_ai_trends(self) -> Any:
        """Get AI hiring trends."""
        cached = self.analytics_repo.get_latest_by_metric("ai_trends")
        if cached:
            return cached.metric_value
        return await self.run_ai_trends()

    async def run_ai_trends(self) -> Any:
        """Run AI trends analysis via R API."""
        result = await self._call_r_api("ai-trends")
        self.analytics_repo.save_analytics("ai_trends", result)
        return result

    async def get_forecast(self) -> Any:
        """Get forecast results."""
        forecasts = self.analytics_repo.get_latest_forecasts()
        if forecasts:
            return [
                {
                    "skill_name": f.skill_name,
                    "forecast_month": f.forecast_month,
                    "predicted_demand": float(f.predicted_demand),
                }
                for f in forecasts
            ]
        return await self.run_forecast()

    async def run_forecast(self) -> Any:
        """Run forecasting via R API."""
        result = await self._call_r_api("forecast")
        # Store forecast results
        if isinstance(result, list):
            for item in result:
                self.analytics_repo.save_forecast(
                    skill_name=item.get("skill_name", "Unknown"),
                    forecast_month=item.get("forecast_month", ""),
                    predicted_demand=item.get("predicted_demand", 0),
                )
        return result

    async def run_all_analytics(self) -> dict:
        """Run all analytics modules."""
        results = {}
        try:
            results["trending_skills"] = await self.run_trending_skills()
        except Exception as e:
            results["trending_skills"] = {"error": str(e)}

        try:
            results["salary_analysis"] = await self.run_salary_analysis()
        except Exception as e:
            results["salary_analysis"] = {"error": str(e)}

        try:
            results["industry_analysis"] = await self.run_industry_analysis()
        except Exception as e:
            results["industry_analysis"] = {"error": str(e)}

        try:
            results["location_analysis"] = await self.run_location_analysis()
        except Exception as e:
            results["location_analysis"] = {"error": str(e)}

        try:
            results["experience_analysis"] = await self.run_experience_analysis()
        except Exception as e:
            results["experience_analysis"] = {"error": str(e)}

        try:
            results["skill_gap"] = await self.run_skill_gap()
        except Exception as e:
            results["skill_gap"] = {"error": str(e)}

        try:
            results["ai_trends"] = await self.run_ai_trends()
        except Exception as e:
            results["ai_trends"] = {"error": str(e)}

        return results

    def get_dashboard_summary(self) -> dict:
        """Get dashboard summary from cached results."""
        total_jobs = self.job_repo.get_total_count()
        total_companies = self.job_repo.get_unique_companies_count()
        avg_salary = self.job_repo.get_average_salary()

        # Get cached analytics for summary
        trending = self.analytics_repo.get_latest_by_metric("trending_skills")
        industry = self.analytics_repo.get_latest_by_metric("industry_analysis")
        location = self.analytics_repo.get_latest_by_metric("location_analysis")
        forecasts = self.analytics_repo.get_latest_forecasts()

        most_demanded_skill = "Python"
        top_industry = "IT"
        top_location = "Bangalore"
        forecasted_top_skill = "AI Engineering"

        if trending and trending.metric_value:
            data = trending.metric_value
            if isinstance(data, list) and len(data) > 0:
                most_demanded_skill = data[0].get("skill", "Python")
            elif isinstance(data, dict) and "skills" in data:
                skills_list = data["skills"]
                if isinstance(skills_list, list) and len(skills_list) > 0:
                    most_demanded_skill = skills_list[0].get("skill", "Python")

        if industry and industry.metric_value:
            data = industry.metric_value
            if isinstance(data, list) and len(data) > 0:
                top_industry = data[0].get("industry", "IT")
            elif isinstance(data, dict) and "industries" in data:
                ind_list = data["industries"]
                if isinstance(ind_list, list) and len(ind_list) > 0:
                    top_industry = ind_list[0].get("industry", "IT")

        if location and location.metric_value:
            data = location.metric_value
            if isinstance(data, list) and len(data) > 0:
                top_location = data[0].get("location", "Bangalore")
            elif isinstance(data, dict) and "locations" in data:
                loc_list = data["locations"]
                if isinstance(loc_list, list) and len(loc_list) > 0:
                    top_location = loc_list[0].get("location", "Bangalore")

        if forecasts:
            max_demand = max(forecasts, key=lambda f: float(f.predicted_demand))
            forecasted_top_skill = max_demand.skill_name

        return {
            "total_jobs": total_jobs,
            "total_companies": total_companies,
            "average_salary": round(avg_salary, 2),
            "most_demanded_skill": most_demanded_skill,
            "top_industry": top_industry,
            "top_location": top_location,
            "forecasted_top_skill": forecasted_top_skill,
        }
