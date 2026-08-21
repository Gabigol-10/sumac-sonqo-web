"""
Schemas específicos para endpoints de administración
"""
from pydantic import BaseModel
from typing import Optional

class AdminStats(BaseModel):
    """Estadísticas generales del sistema"""
    total_participants: int
    total_admins: int
    total_encounters: int
    published_encounters: int
    draft_encounters: int
    average_attendance_rate: float
    active_activities: int
    active_surveys: int
    pending_reflections: int
    total_posts: int

class UserStatusUpdate(BaseModel):
    """Actualizar estado activo de un usuario"""
    is_active: bool

class UserRoleUpdate(BaseModel):
    """Actualizar rol de un usuario"""
    role: str  # "ADMIN" or "PARTICIPANT"
