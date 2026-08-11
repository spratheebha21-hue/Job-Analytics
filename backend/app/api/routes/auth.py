from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.auth_service import AuthService
from app.schemas.user import UserLogin, UserResponse, UserCreate

router = APIRouter(prefix="/api", tags=["Authentication"])


@router.post("/login", response_model=UserResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    service = AuthService(db)
    user = service.authenticate(credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user


@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    service = AuthService(db)
    user = service.create_user(user_data)
    if not user:
        raise HTTPException(status_code=400, detail="Username already exists")
    return user
