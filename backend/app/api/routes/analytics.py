from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/dashboard-summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    return service.get_dashboard_summary()


@router.get("/trending-skills")
async def get_trending_skills(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_trending_skills()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/salary-analysis")
async def get_salary_analysis(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_salary_analysis()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/industry-analysis")
async def get_industry_analysis(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_industry_analysis()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/location-analysis")
async def get_location_analysis(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_location_analysis()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/experience-analysis")
async def get_experience_analysis(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_experience_analysis()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/skill-gap")
async def get_skill_gap(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_skill_gap()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ai-trends")
async def get_ai_trends(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_ai_trends()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/forecast")
async def get_forecast(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        return await service.get_forecast()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/run-analytics")
async def run_analytics(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        results = await service.run_all_analytics()
        return {"message": "Analytics completed", "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/run-forecast")
async def run_forecast(db: Session = Depends(get_db)):
    service = AnalyticsService(db)
    try:
        results = await service.run_forecast()
        return {"message": "Forecasting completed", "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
