from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.models.encounter import Encounter
from app.models.user import User
from app.models.attendance import Attendance
from app.schemas.encounter import EncounterCreate, EncounterUpdate, EncounterResponse
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(prefix="/encounters", tags=["Encounters"])

def init_attendance_for_encounter(db: Session, encounter_id: int):
    # Fetch all active users in the system to initialize attendance
    users = db.query(User).filter(User.is_active == True).all()
    for user in users:
        # Check if attendance already exists to avoid duplicates
        exists = db.query(Attendance).filter(
            Attendance.encounter_id == encounter_id,
            Attendance.user_id == user.id
        ).first()
        if not exists:
            db.add(Attendance(
                encounter_id=encounter_id,
                user_id=user.id,
                status="PENDING"
            ))
    db.commit()

@router.get("", response_model=List[EncounterResponse])
def get_encounters(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "ADMIN":
        encounters = db.query(Encounter).all()
    else:
        encounters = db.query(Encounter).filter(Encounter.is_published == True).all()
    
    # Agregar información de asistencia del usuario actual
    result = []
    for encounter in encounters:
        my_attendance = db.query(Attendance).filter(
            Attendance.encounter_id == encounter.id,
            Attendance.user_id == current_user.id
        ).first()
        
        encounter_dict = {
            "id": encounter.id,
            "title": encounter.title,
            "theme": encounter.theme,
            "description": encounter.description,
            "date": encounter.date,
            "time": encounter.time,
            "location": encounter.location,
            "is_published": encounter.is_published,
            "created_at": encounter.created_at,
            "my_attendance": my_attendance
        }
        result.append(encounter_dict)
    
    return result

@router.post("", response_model=EncounterResponse, status_code=status.HTTP_201_CREATED)
def create_encounter(
    encounter_in: EncounterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    new_encounter = Encounter(
        title=encounter_in.title,
        theme=encounter_in.theme,
        description=encounter_in.description,
        date=encounter_in.date,
        time=encounter_in.time,
        location=encounter_in.location,
        is_published=encounter_in.is_published
    )
    db.add(new_encounter)
    db.commit()
    db.refresh(new_encounter)

    if new_encounter.is_published:
        init_attendance_for_encounter(db, new_encounter.id)

    return new_encounter

@router.get("/{encounter_id}", response_model=EncounterResponse)
def get_encounter_by_id(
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
    
    # Agregar información de asistencia del usuario actual
    my_attendance = db.query(Attendance).filter(
        Attendance.encounter_id == encounter.id,
        Attendance.user_id == current_user.id
    ).first()
    
    return {
        "id": encounter.id,
        "title": encounter.title,
        "theme": encounter.theme,
        "description": encounter.description,
        "date": encounter.date,
        "time": encounter.time,
        "location": encounter.location,
        "is_published": encounter.is_published,
        "created_at": encounter.created_at,
        "my_attendance": my_attendance
    }

@router.put("/{encounter_id}", response_model=EncounterResponse)
def update_encounter(
    encounter_id: int,
    encounter_in: EncounterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    encounter = db.query(Encounter).filter(Encounter.id == encounter_id).first()
    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )

    was_published = encounter.is_published

    # Update fields if provided
    update_data = encounter_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(encounter, field, value)

    db.commit()
    db.refresh(encounter)

    # Initialize attendance if is_published changed from False to True, or was set to True
    if encounter.is_published and not was_published:
        init_attendance_for_encounter(db, encounter.id)

    return encounter

@router.delete("/{encounter_id}", status_code=status.HTTP_200_OK)
def delete_encounter(
    encounter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    encounter = db.query(Encounter).filter(Encounter.id == encounter_id).first()
    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )
    db.delete(encounter)
    db.commit()
    return {"message": "Encuentro eliminado exitosamente"}
