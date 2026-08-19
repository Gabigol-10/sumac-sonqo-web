from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database.database import get_db
from app.models.activity import Activity
from app.models.encounter import Encounter
from app.models.user import User
from app.schemas.activity import (
    ActivityCreate, ActivityUpdate, ActivityResponse, 
    ActivityAssignRequest, ActivityStatusUpdate
)
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(tags=["Activities"])

@router.get("/encounters/{encounter_id}/activities", response_model=List[ActivityResponse])
def get_encounter_activities(
    encounter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    encounter = db.query(Encounter).filter(Encounter.id == encounter_id).first()
    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )
    
    if current_user.role != "ADMIN" and not encounter.is_published:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )

    activities = db.query(Activity).filter(Activity.encounter_id == encounter_id).all()
    return activities

@router.post("/encounters/{encounter_id}/activities", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
def create_encounter_activity(
    encounter_id: int,
    activity_in: ActivityCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    encounter = db.query(Encounter).filter(Encounter.id == encounter_id).first()
    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )
    
    new_activity = Activity(
        encounter_id=encounter_id,
        title=activity_in.title,
        description=activity_in.description,
        due_date=activity_in.due_date,
        status=activity_in.status.upper()
    )
    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)
    return new_activity

@router.put("/activities/{activity_id}", response_model=ActivityResponse)
def update_activity(
    activity_id: int,
    activity_in: ActivityUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Actividad no encontrada"
        )
    
    update_data = activity_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "status" and value:
            value = value.upper()
        setattr(activity, field, value)
        
    db.commit()
    db.refresh(activity)
    return activity

@router.delete("/activities/{activity_id}", status_code=status.HTTP_200_OK)
def delete_activity(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Actividad no encontrada"
        )
    db.delete(activity)
    db.commit()
    return {"message": "Actividad eliminada exitosamente"}

@router.post("/activities/{activity_id}/assign", response_model=ActivityResponse)
def assign_activity_users(
    activity_id: int,
    assign_in: ActivityAssignRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Asigna/Reasigna usuarios a una actividad.
    
    NOTA DE DISEÑO INTENCIONAL: Este endpoint realiza una sobrescritura completa (Full Overwrite) 
    de la lista de asignados en lugar de modificaciones incrementales. El frontend siempre 
    enviará la lista consolidada de identificadores de usuario (user_ids) para actualizar la asignación.
    """
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Actividad no encontrada"
        )
    
    # Verify all user_ids exist
    users = db.query(User).filter(User.id.in_(assign_in.user_ids), User.is_active == True).all()
    if len(users) != len(set(assign_in.user_ids)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uno o más usuarios no son válidos o están inactivos"
        )
    
    activity.assignees = users
    db.commit()
    db.refresh(activity)
    return activity

@router.put("/activities/{activity_id}/status", response_model=ActivityResponse)
def update_activity_status(
    activity_id: int,
    status_in: ActivityStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Actividad no encontrada"
        )
    
    new_status = status_in.status.upper()
    if new_status not in ["PENDING", "IN_PROGRESS", "COMPLETED"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Debe ser PENDING, IN_PROGRESS o COMPLETED"
        )
        
    # Check permissions: Admin or assigned participant
    is_assigned = any(user.id == current_user.id for user in activity.assignees)
    if current_user.role != "ADMIN" and not is_assigned:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes los permisos necesarios para modificar el estado de esta actividad"
        )
        
    activity.status = new_status
    db.commit()
    db.refresh(activity)
    return activity

@router.get("/users/me/activities", response_model=List[ActivityResponse])
def get_my_activities(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Activity).join(Activity.assignees).filter(User.id == current_user.id)
    
    if status:
        query = query.filter(Activity.status == status.upper())
        
    activities = query.order_by(Activity.due_date.asc()).all()
    return activities
