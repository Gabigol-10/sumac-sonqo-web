"""
⚠️ ESTE SCRIPT BORRA TODOS LOS DATOS EXISTENTES. NUNCA EJECUTAR CONTRA LA BASE DE DATOS DE PRODUCCIÓN.
========================================================================================================
Este archivo está destinado EXCLUSIVAMENTE para entornos de desarrollo local ('development').
Eliminará todas las tablas y repoblará la base de datos con el escenario de prueba de la Fase 3.
========================================================================================================
"""

import sys
from datetime import date, time, datetime
from app.core.config import settings
from app.database.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.encounter import Encounter
from app.models.activity import Activity
from app.models.attendance import Attendance
from app.models.reflection import Reflection
from app.models.survey import Survey, SurveyResponse
from app.models.post import Post, Comment
from app.core.security import get_password_hash

def seed_db():
    # ----------------------------------------------------
    # 0. PROTECCIÓN DE SEGURIDAD CONTRA PRODUCCIÓN
    # ----------------------------------------------------
    env = getattr(settings, "ENVIRONMENT", "").lower()
    if env != "development":
        print("================================================================================")
        print("[ERROR DE SEGURIDAD CRÍTICO] Ejecución abortada.")
        print(f"El entorno configurado es '{settings.ENVIRONMENT}', pero este script SOLO puede ejecutarse en 'development'.")
        print("No se ha modificado ni eliminado ningún dato de la base de datos.")
        print("================================================================================")
        sys.exit(1)

    # Confirmación interactiva (permite bandera --yes o -y para scripts no interactivos)
    if "--yes" not in sys.argv and "-y" not in sys.argv:
        print("================================================================================")
        print("⚠️  ADVERTENCIA: Este script ELIMINARÁ y REGENERARÁ TODAS las tablas y datos locales.")
        print("================================================================================")
        confirm = input("Escribe 'CONFIRMAR' para proceder: ").strip()
        if confirm != "CONFIRMAR":
            print("Operación cancelada por el usuario. No se realizaron cambios.")
            sys.exit(0)

    print("\n==================================================")
    print(">>> INICIANDO POBLAMIENTO DE BASE DE DATOS (FASE 3)")
    print("==================================================")
    
    # 1. Recrear tablas para garantizar idempotencia total y estado limpio
    print("\n1. Recreando esquema de base de datos de forma limpia e idempotente...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("   [OK] Tablas recreadas exitosamente.")

    db = SessionLocal()
    try:
        # ----------------------------------------------------
        # 2. USUARIOS (3 ADMIN + 7 PARTICIPANT)
        # ----------------------------------------------------
        print("\n2. Creando usuarios (3 Administradores y 7 Participantes)...")
        admins_data = [
            ("Admin", "Uno", "admin1@sumacsonqo.org", "admin123"),
            ("Admin", "Dos", "admin2@sumacsonqo.org", "admin123"),
            ("Admin", "Tres", "admin3@sumacsonqo.org", "admin123"),
        ]
        participants_data = [
            ("Gabriel", "Gomez", "gabriel@sumacsonqo.org", "gabriel123"),
            ("Teresa", "Chavez", "teresa@sumacsonqo.org", "teresa123"),
            ("Maria", "Rodriguez", "maria@sumacsonqo.org", "maria123"),
            ("Juan", "Perez", "juan@sumacsonqo.org", "juan123"),
            ("Lucia", "Flores", "lucia@sumacsonqo.org", "lucia123"),
            ("Carlos", "Mendoza", "carlos@sumacsonqo.org", "carlos123"),
            ("Sofia", "Quispe", "sofia@sumacsonqo.org", "sofia123"),
        ]

        users = {}
        for first, last, email, pwd in admins_data:
            user = User(
                first_name=first,
                last_name=last,
                email=email,
                hashed_password=get_password_hash(pwd),
                role="ADMIN",
                is_active=True
            )
            db.add(user)
            users[email] = user

        for first, last, email, pwd in participants_data:
            user = User(
                first_name=first,
                last_name=last,
                email=email,
                hashed_password=get_password_hash(pwd),
                role="PARTICIPANT",
                is_active=True
            )
            db.add(user)
            users[email] = user

        db.commit()
        for u in users.values():
            db.refresh(u)
        print(f"   [OK] {len(users)} usuarios creados.")

        # ----------------------------------------------------
        # 3. ENCUENTROS
        # ----------------------------------------------------
        print("\n3. Creando encuentros (1 pasado publicado, 1 futuro publicado, 1 futuro no publicado)...")
        enc_past = Encounter(
            title="Encuentro de Fraternidad y Bienvenida",
            theme="Un solo corazón en comunidad",
            description="Primer gran encuentro del año para compartir experiencias, dinámicas y renovar nuestro compromiso comunitario.",
            date=date(2026, 7, 15),
            time=time(18, 0, 0),
            location="Salón Parroquial San Francisco",
            is_published=True
        )
        enc_future_pub = Encounter(
            title="Jornada de Oración y Alabanza",
            theme="Renovados por la Gracia",
            description="Tarde de alabanza, testimonios, dinámicas grupales y adoración comunitaria.",
            date=date(2026, 9, 12),
            time=time(16, 0, 0),
            location="Capilla Principal Sumac Sonqo",
            is_published=True
        )
        enc_future_unpub = Encounter(
            title="Retiro Espiritual de Primavera",
            theme="Caminando en la Luz",
            description="Retiro cerrado de fin de semana para profundizar en la vida interior y el discernimiento.",
            date=date(2026, 10, 24),
            time=time(9, 0, 0),
            location="Casa de Retiro Betania",
            is_published=False
        )
        db.add_all([enc_past, enc_future_pub, enc_future_unpub])
        db.commit()
        db.refresh(enc_past)
        db.refresh(enc_future_pub)
        db.refresh(enc_future_unpub)
        print("   [OK] 3 encuentros creados.")

        # ----------------------------------------------------
        # 4. ACTIVIDADES (Cubriendo PENDING, IN_PROGRESS, COMPLETED)
        # ----------------------------------------------------
        print("\n4. Creando actividades (con asignación múltiple y 3 estados: PENDING, IN_PROGRESS, COMPLETED)...")
        act_completed = Activity(
            encounter_id=enc_past.id,
            title="Organización de la dinámica de integración",
            description="Diseñar las tarjetas de preguntas, preparar el material y guiar los grupos de bienvenida.",
            due_date=date(2026, 7, 14),
            status="COMPLETED"
        )
        act_completed.assignees = [
            users["gabriel@sumacsonqo.org"],
            users["teresa@sumacsonqo.org"],
            users["juan@sumacsonqo.org"],
            users["maria@sumacsonqo.org"]
        ]

        act_in_progress = Activity(
            encounter_id=enc_future_pub.id,
            title="Coordinar el coro y repertorio musical",
            description="Seleccionar los cantos de alabanza, ensayar las voces y coordinar los instrumentos.",
            due_date=date(2026, 9, 10),
            status="IN_PROGRESS"
        )
        act_in_progress.assignees = [
            users["lucia@sumacsonqo.org"],
            users["carlos@sumacsonqo.org"]
        ]

        act_pending = Activity(
            encounter_id=enc_future_pub.id,
            title="Preparar el refrigerio comunitario",
            description="Organizar compras, coordinar voluntarios para servir y preparar bocaditos.",
            due_date=date(2026, 9, 11),
            status="PENDING"
        )
        act_pending.assignees = [
            users["sofia@sumacsonqo.org"],
            users["gabriel@sumacsonqo.org"]
        ]

        db.add_all([act_completed, act_in_progress, act_pending])
        db.commit()
        print("   [OK] 3 actividades creadas con sus asignaciones correspondientes.")

        # ----------------------------------------------------
        # 5. ASISTENCIA
        # ----------------------------------------------------
        print("\n5. Registrando asistencias...")
        # Encuentro pasado: mezcla de ATTENDED y ABSENT
        past_attendance = [
            (users["admin1@sumacsonqo.org"].id, "ATTENDED"),
            (users["admin2@sumacsonqo.org"].id, "ATTENDED"),
            (users["admin3@sumacsonqo.org"].id, "ABSENT"),
            (users["gabriel@sumacsonqo.org"].id, "ATTENDED"),
            (users["teresa@sumacsonqo.org"].id, "ATTENDED"),
            (users["maria@sumacsonqo.org"].id, "ATTENDED"),
            (users["juan@sumacsonqo.org"].id, "ATTENDED"),
            (users["lucia@sumacsonqo.org"].id, "ATTENDED"),
            (users["carlos@sumacsonqo.org"].id, "ABSENT"),
            (users["sofia@sumacsonqo.org"].id, "ABSENT"),
        ]
        for uid, stat in past_attendance:
            db.add(Attendance(encounter_id=enc_past.id, user_id=uid, status=stat))

        # Encuentro futuro publicado: mezcla de CONFIRMED y PENDING
        future_attendance = [
            (users["admin1@sumacsonqo.org"].id, "CONFIRMED"),
            (users["admin2@sumacsonqo.org"].id, "CONFIRMED"),
            (users["admin3@sumacsonqo.org"].id, "PENDING"),
            (users["gabriel@sumacsonqo.org"].id, "CONFIRMED"),
            (users["teresa@sumacsonqo.org"].id, "CONFIRMED"),
            (users["lucia@sumacsonqo.org"].id, "CONFIRMED"),
            (users["sofia@sumacsonqo.org"].id, "CONFIRMED"),
            (users["maria@sumacsonqo.org"].id, "PENDING"),
            (users["juan@sumacsonqo.org"].id, "PENDING"),
            (users["carlos@sumacsonqo.org"].id, "PENDING"),
        ]
        for uid, stat in future_attendance:
            db.add(Attendance(encounter_id=enc_future_pub.id, user_id=uid, status=stat))

        db.commit()
        print("   [OK] Asistencias registradas para encuentros pasados y futuros.")

        # ----------------------------------------------------
        # 6. REFLEXIONES
        # ----------------------------------------------------
        print("\n6. Creando reflexiones (anónimas, públicas y por moderar)...")
        reflections = [
            Reflection(
                encounter_id=enc_past.id,
                user_id=users["gabriel@sumacsonqo.org"].id,
                content="Sentí una profunda paz durante el momento de oración silenciosa. Dios nos renueva el corazón.",
                is_anonymous=True,
                is_approved=True
            ),
            Reflection(
                encounter_id=enc_past.id,
                user_id=users["teresa@sumacsonqo.org"].id,
                content="Fue una bendición ver a tantos jóvenes reunidos y con ganas de servir a la comunidad.",
                is_anonymous=False,
                is_approved=True
            ),
            Reflection(
                encounter_id=enc_past.id,
                user_id=users["carlos@sumacsonqo.org"].id,
                content="Reflexión de prueba que está en estado no aprobada para verificar la moderación.",
                is_anonymous=False,
                is_approved=False
            ),
        ]
        db.add_all(reflections)
        db.commit()
        print("   [OK] 3 reflexiones registradas.")

        # ----------------------------------------------------
        # 7. ENCUESTAS Y VOTOS
        # ----------------------------------------------------
        print("\n7. Creando encuestas y registrando votos distribuidos...")
        survey_active = Survey(
            question="¿Qué tema principal te gustaría profundizar en nuestro próximo taller formativo?",
            options=[
                "Oración y discernimiento personal",
                "Liderazgo y trabajo en equipo",
                "Música y alabanza litúrgica",
                "Acción social y servicio comunitario"
            ],
            is_active=True
        )
        survey_inactive = Survey(
            question="¿En qué horario prefieres realizar los ensayos semanales del coro?",
            options=["Sábados 4:00 PM", "Domingos 11:30 AM", "Viernes 7:00 PM"],
            is_active=False
        )
        db.add_all([survey_active, survey_inactive])
        db.commit()
        db.refresh(survey_active)
        db.refresh(survey_inactive)

        # Votos de 5 usuarios distintos distribuidos en la encuesta activa
        votes = [
            (users["gabriel@sumacsonqo.org"].id, "Oración y discernimiento personal"),
            (users["teresa@sumacsonqo.org"].id, "Liderazgo y trabajo en equipo"),
            (users["juan@sumacsonqo.org"].id, "Liderazgo y trabajo en equipo"),
            (users["maria@sumacsonqo.org"].id, "Música y alabanza litúrgica"),
            (users["lucia@sumacsonqo.org"].id, "Oración y discernimiento personal"),
        ]
        for uid, opt in votes:
            db.add(SurveyResponse(survey_id=survey_active.id, user_id=uid, selected_option=opt))

        db.commit()
        print("   [OK] 2 encuestas creadas y 5 votos registrados exitosamente.")

        # ----------------------------------------------------
        # 8. COMUNIDAD (POSTS Y COMENTARIOS)
        # ----------------------------------------------------
        print("\n8. Creando publicaciones y comentarios en la comunidad...")
        post1 = Post(
            user_id=users["gabriel@sumacsonqo.org"].id,
            content="¡Hermanos! Muy agradecido con todos por la entrega y alegría en el último encuentro. ¡Sigamos con el corazón encendido! ❤️",
            is_pinned=False
        )
        post2 = Post(
            user_id=users["lucia@sumacsonqo.org"].id,
            content="Aviso para los integrantes del coro: este viernes a las 6:30 PM repasaremos los cantos para la misa comunitaria.",
            is_pinned=False
        )
        # Crear un post destacado (aviso oficial) por un admin
        post_pinned = Post(
            user_id=users["admin1@sumacsonqo.org"].id,
            content="📢 AVISO IMPORTANTE: El próximo encuentro será el 12 de septiembre a las 4:00 PM en la Capilla Principal. ¡Los esperamos con el corazón abierto! ❤️",
            is_pinned=True
        )
        db.add_all([post1, post2, post_pinned])
        db.commit()
        db.refresh(post1)
        db.refresh(post2)
        db.refresh(post_pinned)

        db.add_all([post1, post2, post_pinned])
        db.commit()
        db.refresh(post1)
        db.refresh(post2)
        db.refresh(post_pinned)

        # Comentarios distribuidos
        comments = [
            Comment(
                post_id=post1.id,
                user_id=users["teresa@sumacsonqo.org"].id,
                content="¡Así es Gabriel! Una alegría inmensa compartir este camino juntos."
            ),
            Comment(
                post_id=post1.id,
                user_id=users["admin1@sumacsonqo.org"].id,
                content="Felicidades a todos los participantes por su perseverancia y fe."
            ),
            Comment(
                post_id=post1.id,
                user_id=users["juan@sumacsonqo.org"].id,
                content="¡Nos vemos con entusiasmo en la próxima jornada!"
            ),
            Comment(
                post_id=post2.id,
                user_id=users["carlos@sumacsonqo.org"].id,
                content="¡Excelente Lucia! Ya tengo impresas las partituras."
            ),
            Comment(
                post_id=post2.id,
                user_id=users["sofia@sumacsonqo.org"].id,
                content="¡Presente! Ahí estaré puntual."
            ),
        ]
        db.add_all(comments)
        db.commit()
        print("   [OK] 3 publicaciones (1 destacada como aviso) y 5 comentarios creados.")

        print("\n==================================================")
        print(">>> SEED COMPLETADO EXITOSAMENTE (FASE 3 LISTA)")
        print("==================================================")

    except Exception as e:
        db.rollback()
        print(f"\n[ERROR] Error durante el seed: {e}")
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
