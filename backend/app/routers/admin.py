"""
Router para endpoints administrativos
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.database.database import get_db
from app.models.user import User
from app.models.encounter import Encounter
from app.models.activity import Activity
from app.models.attendance import Attendance
from app.models.reflection import Reflection
from app.models.survey import Survey
from app.models.post import Post
from app.schemas.admin import AdminStats, UserStatusUpdate, UserRoleUpdate
from app.schemas.user import UserResponse
from app.dependencies.auth import get_current_active_admin

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/stats", response_model=AdminStats)
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Obtener estadísticas generales del sistema
    """
    # Conteo de usuarios por rol
    total_participants = db.query(User).filter(
        User.role == "PARTICIPANT",
        User.is_active == True
    ).count()
    
    total_admins = db.query(User).filter(
        User.role == "ADMIN",
        User.is_active == True
    ).count()
    
    # Conteo de encuentros
    total_encounters = db.query(Encounter).count()
    published_encounters = db.query(Encounter).filter(Encounter.is_published == True).count()
    draft_encounters = total_encounters - published_encounters
    
    # Calcular tasa promedio de asistencia
    # Solo considerar encuentros publicados con registros de asistencia ATTENDED
    attended_count = db.query(Attendance).filter(
        Attendance.status == "ATTENDED"
    ).count()
    
    total_attendance_records = db.query(Attendance).count()
    
    average_attendance_rate = 0.0
    if total_attendance_records > 0:
        average_attendance_rate = (attended_count / total_attendance_records) * 100
    
    # Actividades activas (no completadas)
    active_activities = db.query(Activity).filter(
        Activity.status != "COMPLETED"
    ).count()
    
    # Encuestas activas
    active_surveys = db.query(Survey).filter(Survey.is_active == True).count()
    
    # Reflexiones pendientes de aprobación
    pending_reflections = db.query(Reflection).filter(
        Reflection.is_approved == False
    ).count()
    
    # Total de posts
    total_posts = db.query(Post).count()
    
    return AdminStats(
        total_participants=total_participants,
        total_admins=total_admins,
        total_encounters=total_encounters,
        published_encounters=published_encounters,
        draft_encounters=draft_encounters,
        average_attendance_rate=round(average_attendance_rate, 2),
        active_activities=active_activities,
        active_surveys=active_surveys,
        pending_reflections=pending_reflections,
        total_posts=total_posts
    )

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Obtener todos los usuarios (activos e inactivos)
    """
    users = db.query(User).all()
    return users

@router.put("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Actualizar rol de un usuario (ADMIN <-> PARTICIPANT)
    Validación: nunca puede quedar el sistema sin al menos un ADMIN activo
    """
    # Validar rol válido
    new_role = role_update.role.upper()
    if new_role not in ["ADMIN", "PARTICIPANT"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rol inválido. Debe ser ADMIN o PARTICIPANT"
        )
    
    # Buscar usuario objetivo
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Si se intenta degradar de ADMIN a PARTICIPANT
    if target_user.role == "ADMIN" and new_role == "PARTICIPANT":
        # Contar cuántos admins activos hay
        active_admins_count = db.query(User).filter(
            User.role == "ADMIN",
            User.is_active == True
        ).count()
        
        # Si este es el último admin activo, rechazar
        if active_admins_count <= 1 and target_user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede degradar al último administrador activo. Debe haber al menos un ADMIN activo en el sistema."
            )
    
    # Actualizar rol
    target_user.role = new_role
    db.commit()
    db.refresh(target_user)
    
    return target_user

@router.put("/users/{user_id}/status", response_model=UserResponse)
def update_user_status(
    user_id: int,
    status_update: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Activar/desactivar un usuario
    Validación: nunca puede quedar el sistema sin al menos un ADMIN activo
    """
    # Buscar usuario objetivo
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Si se intenta desactivar un admin
    if target_user.role == "ADMIN" and not status_update.is_active and target_user.is_active:
        # Contar cuántos admins activos hay
        active_admins_count = db.query(User).filter(
            User.role == "ADMIN",
            User.is_active == True
        ).count()
        
        # Si este es el último admin activo, rechazar
        if active_admins_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede desactivar al último administrador activo. Debe haber al menos un ADMIN activo en el sistema."
            )
    
    # Actualizar estado
    target_user.is_active = status_update.is_active
    db.commit()
    db.refresh(target_user)
    
    return target_user
