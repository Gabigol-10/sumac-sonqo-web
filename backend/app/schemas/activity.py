from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List
from app.schemas.user import UserResponse

class ActivityBase(BaseModel):
    title: str = Field(..., max_length=100)
    description: Optional[str] = None
    due_date: date
    status: str = Field("PENDING", max_length=20) # "PENDING", "IN_PROGRESS", "COMPLETED"

class ActivityCreate(ActivityBase):
    encounter_id: int

class ActivityUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    due_date: Optional[date] = None
    status: Optional[str] = Field(None, max_length=20)

class ActivityResponse(ActivityBase):
    id: int
    encounter_id: int
    created_at: datetime
    assignees: List[UserResponse] = []

    class Config:
        from_attributes = True

class ActivityAssignRequest(BaseModel):
    user_ids: List[int]

class ActivityStatusUpdate(BaseModel):
    status: str = Field(..., description="PENDING, IN_PROGRESS, or COMPLETED")
