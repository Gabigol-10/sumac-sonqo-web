from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.user import UserResponse

class ReflectionBase(BaseModel):
    content: str
    is_anonymous: bool = False

class ReflectionCreate(ReflectionBase):
    pass

class ReflectionApprovalUpdate(BaseModel):
    is_approved: bool

class ReflectionResponse(BaseModel):
    id: int
    encounter_id: int
    content: str
    is_anonymous: bool
    created_at: datetime
    user_id: Optional[int] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class ReflectionAdminResponse(BaseModel):
    id: int
    encounter_id: int
    user_id: int
    content: str
    is_anonymous: bool
    is_approved: bool
    created_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
