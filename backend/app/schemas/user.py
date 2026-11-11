from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional

class UserBase(BaseModel):
    first_name: str = Field(..., max_length=50)
    last_name: str = Field(..., max_length=50)
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    # Rol solicitado: "PARTICIPANT" (default) o "ADMIN" (requiere admin_code válido)
    role: Optional[str] = Field("PARTICIPANT", pattern="^(PARTICIPANT|ADMIN)$")
    # Código secreto que autoriza crear cuentas de administrador
    admin_code: Optional[str] = None

class UserUpdate(BaseModel):
    first_name: str = Field(None, max_length=50)
    last_name: str = Field(None, max_length=50)
    email: EmailStr = None
    password: str = Field(None, min_length=6)

class UserResponse(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserRoleUpdate(BaseModel):
    role: str = Field(..., description="ADMIN or PARTICIPANT")

class UserLogin(BaseModel):
    email: EmailStr
    password: str
