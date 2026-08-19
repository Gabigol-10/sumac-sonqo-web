from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.schemas.user import UserResponse

class AttendanceBase(BaseModel):
    status: str = Field("PENDING", max_length=20) # "PENDING", "CONFIRMED", "ATTENDED", "ABSENT"

class AttendanceParticipantUpdate(BaseModel):
    status: str = Field(..., description="PENDING or CONFIRMED")

class AttendanceAdminUpdate(BaseModel):
    user_id: int
    status: str = Field(..., description="PENDING, CONFIRMED, ATTENDED, or ABSENT")

class AttendanceResponse(AttendanceBase):
    id: int
    encounter_id: int
    user_id: int
    updated_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
