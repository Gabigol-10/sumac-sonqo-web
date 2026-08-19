import sys
from app.database.database import SessionLocal, Base, engine
from app.models.user import User
from app.core.security import get_password_hash

def seed_db():
    print("Iniciando la creación de tablas...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if we already have admin users
        admin_count = db.query(User).filter(User.role == "ADMIN").count()
        if admin_count > 0:
            print("La base de datos ya contiene administradores. Omitiendo seed.")
            return

        print("Creando los 3 administradores iniciales...")
        # Add 3 initial admins
        admins_data = [
            ("Admin", "Uno", "admin1@sumacsonqo.org", "admin123"),
            ("Admin", "Dos", "admin2@sumacsonqo.org", "admin123"),
            ("Admin", "Tres", "admin3@sumacsonqo.org", "admin123"),
        ]

        for first, last, email, password in admins_data:
            admin_user = User(
                first_name=first,
                last_name=last,
                email=email,
                hashed_password=get_password_hash(password),
                role="ADMIN",
                is_active=True
            )
            db.add(admin_user)

        # Add 2 initial participants
        participants_data = [
            ("Gabriel", "Gomez", "gabriel@sumacsonqo.org", "gabriel123"),
            ("Teresa", "Chavez", "teresa@sumacsonqo.org", "teresa123"),
        ]

        for first, last, email, password in participants_data:
            part_user = User(
                first_name=first,
                last_name=last,
                email=email,
                hashed_password=get_password_hash(password),
                role="PARTICIPANT",
                is_active=True
            )
            db.add(part_user)

        db.commit()
        print("Seed completado exitosamente.")
    except Exception as e:
        db.rollback()
        print(f"Error durante el seed: {e}")
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
