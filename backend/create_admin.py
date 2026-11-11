"""
Crea (o actualiza) el primer usuario ADMIN en la base de datos.

A diferencia de seed.py, este script NO borra nada: es seguro para
producción y sirve para el arranque inicial cuando la base de datos
está vacía.

Uso:
    python create_admin.py <nombre> <apellido> <email> <contraseña>

Ejemplo:
    python create_admin.py Admin Principal admin@sumacsonqo.org MiClaveSegura123

Si el email ya existe, el script se detiene sin modificar nada.
"""

import sys

from app.database.database import SessionLocal, Base, engine
from app.models.user import User
from app.core.security import get_password_hash


def create_admin(first_name: str, last_name: str, email: str, password: str) -> None:
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"[ERROR] Ya existe un usuario con el email '{email}'. No se modificó nada.")
            sys.exit(1)

        user = User(
            first_name=first_name,
            last_name=last_name,
            email=email,
            hashed_password=get_password_hash(password),
            role="ADMIN",
            is_active=True,
        )
        db.add(user)
        db.commit()
        print(f"[OK] Administrador '{email}' creado exitosamente.")
    finally:
        db.close()


if __name__ == "__main__":
    if len(sys.argv) != 5:
        print("Uso: python create_admin.py <nombre> <apellido> <email> <contraseña>")
        sys.exit(1)

    name, last, mail, pwd = sys.argv[1:5]
    if len(pwd) < 6:
        print("[ERROR] La contraseña debe tener al menos 6 caracteres.")
        sys.exit(1)

    create_admin(name, last, mail, pwd)
