from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.models.reflection import Reflection
from app.models.encounter import Encounter
from app.models.user import User
from app.schemas.reflection import (
    ReflectionCreate, ReflectionApprovalUpdate, ReflectionResponse, ReflectionAdminResponse
)
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(tags=["Reflections"])

@router.get("/encounters/{encounter_id}/reflections", response_model=List[ReflectionResponse])
def get_encounter_reflections(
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

    # Public endpoint only lists approved reflections
    reflections = db.query(Reflection).filter(
        Reflection.encounter_id == encounter_id,
        Reflection.is_approved == True
    ).all()

    response_list = []
    for r in reflections:
        if r.is_anonymous:
            # Mask user information completely if is_anonymous is True
            response_list.append(ReflectionResponse(
                id=r.id,
                encounter_id=r.encounter_id,
                content=r.content,
                is_anonymous=r.is_anonymous,
                created_at=r.created_at,
                user_id=None,
                user=None
            ))
        else:
            response_list.append(ReflectionResponse(
                id=r.id,
                encounter_id=r.encounter_id,
                content=r.content,
                is_anonymous=r.is_anonymous,
                created_at=r.created_at,
                user_id=r.user_id,
                user=r.user
            ))
            
    return response_list

@router.post("/encounters/{encounter_id}/reflections", response_model=ReflectionResponse, status_code=status.HTTP_201_CREATED)
def create_reflection(
    encounter_id: int,
    reflection_in: ReflectionCreate,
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

    new_reflection = Reflection(
        encounter_id=encounter_id,
        user_id=current_user.id,
        content=reflection_in.content,
        is_anonymous=reflection_in.is_anonymous,
        is_approved=True # Approved by default
    )
    db.add(new_reflection)
    db.commit()
    db.refresh(new_reflection)

    # Return masked or normal depending on is_anonymous flag
    if new_reflection.is_anonymous:
        return ReflectionResponse(
            id=new_reflection.id,
            encounter_id=new_reflection.encounter_id,
            content=new_reflection.content,
            is_anonymous=new_reflection.is_anonymous,
            created_at=new_reflection.created_at,
            user_id=None,
            user=None
        )
    return new_reflection

@router.get("/admin/reflections", response_model=List[ReflectionAdminResponse])
def get_all_reflections_admin(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    # Admins can see all reflections, showing original authors (even for anonymous ones)
    reflections = db.query(Reflection).all()
    return reflections

@router.put("/admin/reflections/{reflection_id}/approve", response_model=ReflectionAdminResponse)
def approve_reflection(
    reflection_id: int,
    approval_in: ReflectionApprovalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    reflection = db.query(Reflection).filter(Reflection.id == reflection_id).first()
    if not reflection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reflexión no encontrada"
        )
    
    reflection.is_approved = approval_in.is_approved
    db.commit()
    db.refresh(reflection)
    return reflection
