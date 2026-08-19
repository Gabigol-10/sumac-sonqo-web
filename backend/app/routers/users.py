from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse, UserRoleUpdate
from app.dependencies.auth import get_current_active_admin

router = APIRouter(prefix="/admin/users", tags=["Admin Users"])

@router.get("", response_model=List[UserResponse])
def get_all_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    users = db.query(User).all()
    return users

@router.put("/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    target_role = role_update.role.upper()
    if target_role not in ["ADMIN", "PARTICIPANT"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rol inválido. Debe ser ADMIN o PARTICIPANT"
        )

    # Fetch user to update
    user_to_update = db.query(User).filter(User.id == user_id).first()
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )

    # Safety Check: Cannot demote the last active admin
    if user_to_update.role == "ADMIN" and target_role == "PARTICIPANT":
        admin_count = db.query(User).filter(User.role == "ADMIN", User.is_active == True).count()
        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede cambiar el rol del único administrador activo del sistema."
            )

    user_to_update.role = target_role
    db.add(user_to_update)
    db.commit()
    db.refresh(user_to_update)
    return user_to_update
