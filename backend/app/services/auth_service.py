from sqlalchemy.orm import Session
from app.repositories.user_repository import UserRepository
from app.core.security import verify_password, hash_password
from app.schemas.user import UserLogin, UserResponse, UserCreate
from typing import Optional


class AuthService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def authenticate(self, credentials: UserLogin) -> Optional[UserResponse]:
        user = self.repo.get_by_username(credentials.username)
        if not user:
            return None
        if not verify_password(credentials.password, user.password):
            return None
        return UserResponse.model_validate(user)

    def create_user(self, user_data: UserCreate) -> Optional[UserResponse]:
        existing = self.repo.get_by_username(user_data.username)
        if existing:
            return None
        hashed_pw = hash_password(user_data.password)
        user = self.repo.create(user_data.username, hashed_pw, user_data.role)
        return UserResponse.model_validate(user)

    def get_user(self, user_id: int) -> Optional[UserResponse]:
        user = self.repo.get_by_id(user_id)
        if not user:
            return None
        return UserResponse.model_validate(user)
