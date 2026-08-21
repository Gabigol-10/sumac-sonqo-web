from pydantic import BaseModel, Field
from datetime import date, time, datetime
from typing import Optional
from app.schemas.attendance import AttendanceResponse

class EncounterBase(BaseModel):
    title: str = Field(..., max_length=100)
    theme: Optional[str] = Field(None, max_length=150)
    description: Optional[str] = None
    date: date
    time: time
    location: str = Field(..., max_length=150)
    is_published: bool = True

class EncounterCreate(EncounterBase):
    pass

class EncounterUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=100)
    theme: Optional[str] = Field(None, max_length=150)
    description: Optional[str] = None
    date: Optional[date] = None
    time: Optional[time] = None
    location: Optional[str] = Field(None, max_length=150)
    is_published: Optional[bool] = None

class EncounterResponse(EncounterBase):
    id: int
    created_at: datetime
    my_attendance: Optional[AttendanceResponse] = None

    class Config:
        from_attributes = True
