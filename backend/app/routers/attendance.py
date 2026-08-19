from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.models.attendance import Attendance
from app.models.encounter import Encounter
from app.models.user import User
from app.schemas.attendance import (
    AttendanceParticipantUpdate, AttendanceAdminUpdate, AttendanceResponse
)
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(prefix="/encounters", tags=["Attendance"])

@router.get("/{encounter_id}/attendance", response_model=List[AttendanceResponse])
def get_encounter_attendance(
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
    
    records = db.query(Attendance).filter(Attendance.encounter_id == encounter_id).all()
    return records

@router.get("/{encounter_id}/attendance/me", response_model=AttendanceResponse)
def get_my_attendance(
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

    att = db.query(Attendance).filter(
        Attendance.encounter_id == encounter_id,
        Attendance.user_id == current_user.id
    ).first()

    if not att:
        # Create dynamically to avoid errors for users registered after publication
        att = Attendance(
            encounter_id=encounter_id,
            user_id=current_user.id,
            status="PENDING"
        )
        db.add(att)
        db.commit()
        db.refresh(att)

    return att

@router.put("/{encounter_id}/attendance/me", response_model=AttendanceResponse)
def update_my_attendance(
    encounter_id: int,
    att_in: AttendanceParticipantUpdate,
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

    target_status = att_in.status.upper()
    if target_status not in ["CONFIRMED", "PENDING"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Los participantes solo pueden confirmar (CONFIRMED) o cancelar (PENDING) su asistencia."
        )

    att = db.query(Attendance).filter(
        Attendance.encounter_id == encounter_id,
        Attendance.user_id == current_user.id
    ).first()

    if not att:
        att = Attendance(
            encounter_id=encounter_id,
            user_id=current_user.id,
            status=target_status
        )
        db.add(att)
    else:
        att.status = target_status

    db.commit()
    db.refresh(att)
    return att

@router.put("/{encounter_id}/attendance", response_model=AttendanceResponse)
def update_user_attendance_admin(
    encounter_id: int,
    att_in: AttendanceAdminUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    encounter = db.query(Encounter).filter(Encounter.id == encounter_id).first()
    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuentro no encontrado"
        )

    target_status = att_in.status.upper()
    if target_status not in ["PENDING", "CONFIRMED", "ATTENDED", "ABSENT"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Estado inválido. Debe ser PENDING, CONFIRMED, ATTENDED o ABSENT."
        )

    # Verify target user exists
    target_user = db.query(User).filter(User.id == att_in.user_id, User.is_active == True).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario participante no encontrado"
        )

    att = db.query(Attendance).filter(
        Attendance.encounter_id == encounter_id,
        Attendance.user_id == att_in.user_id
    ).first()

    if not att:
        att = Attendance(
            encounter_id=encounter_id,
            user_id=att_in.user_id,
            status=target_status
        )
        db.add(att)
    else:
        att.status = target_status

    db.commit()
    db.refresh(att)
    return att
