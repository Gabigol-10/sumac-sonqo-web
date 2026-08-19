from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Dict, Optional

class SurveyBase(BaseModel):
    question: str = Field(..., max_length=255)
    options: List[str]

class SurveyCreate(SurveyBase):
    pass

class SurveyResponse(SurveyBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class SurveyVote(BaseModel):
    selected_option: str = Field(..., max_length=100)

class SurveyVoteResponse(BaseModel):
    id: int
    survey_id: int
    user_id: int
    selected_option: str
    created_at: datetime

    class Config:
        from_attributes = True

class SurveyResults(BaseModel):
    survey_id: int
    question: str
    options: List[str]
    is_active: bool
    results: Dict[str, int]

class SurveyStatusUpdate(BaseModel):
    is_active: bool
