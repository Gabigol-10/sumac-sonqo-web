"""
Tests para verificar las correcciones de la Fase 5:
1. Campo my_attendance en encuentros
2. Rutas correctas de reflexiones
3. Seguridad de datos de asistencia
"""

import pytest
from fastapi.testclient import TestClient
from datetime import date, time
from app.main import app
from app.database.database import Base, engine, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.models.encounter import Encounter
from app.models.attendance import Attendance
from app.models.reflection import Reflection

client = TestClient(app)

@pytest.fixture(scope="function", autouse=True)
def setup_database():
    """Recreate database schema before each test"""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def test_users():
    """Create test users"""
    db = SessionLocal()
    try:
        admin = User(
            first_name="Admin", last_name="Test", email="admin@test.com",
            hashed_password=get_password_hash("admin123"), role="ADMIN", is_active=True
        )
        participant1 = User(
            first_name="Gabriel", last_name="Test", email="gabriel@test.com",
            hashed_password=get_password_hash("gabriel123"), role="PARTICIPANT", is_active=True
        )
        participant2 = User(
            first_name="Maria", last_name="Test", email="maria@test.com",
            hashed_password=get_password_hash("maria123"), role="PARTICIPANT", is_active=True
        )
        
        db.add_all([admin, participant1, participant2])
        db.commit()
        db.refresh(admin)
        db.refresh(participant1)
        db.refresh(participant2)
        
        return {"admin": admin, "participant1": participant1, "participant2": participant2}
    finally:
        db.close()

def login_user(email, password):
    """Helper to login and get cookies"""
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response.cookies

# ═══════════════════════════════════════════════════════════════
# TESTS: my_attendance en Encuentros
# ═══════════════════════════════════════════════════════════════

def test_encounter_includes_my_attendance(test_users):
    """
    GET /api/encounters debe incluir my_attendance para cada encuentro
    """
    db = SessionLocal()
    try:
        # Crear encuentro publicado
        encounter = Encounter(
            title="Encuentro Test",
            theme="Tema Test",
            date=date(2026, 9, 15),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Crear registros de asistencia para ambos participantes
        att1 = Attendance(encounter_id=encounter.id, user_id=test_users["participant1"].id, status="CONFIRMED")
        att2 = Attendance(encounter_id=encounter.id, user_id=test_users["participant2"].id, status="PENDING")
        db.add_all([att1, att2])
        db.commit()
        
        # Login como Gabriel
        cookies = login_user("gabriel@test.com", "gabriel123")
        
        # Obtener lista de encuentros
        response = client.get("/api/encounters", cookies=cookies)
        assert response.status_code == 200
        encounters = response.json()
        
        # Verificar que incluye my_attendance
        assert len(encounters) >= 1
        my_encounter = next((e for e in encounters if e["id"] == encounter.id), None)
        assert my_encounter is not None, "El encuentro debería estar en la lista"
        assert "my_attendance" in my_encounter, "Debe incluir campo my_attendance"
        assert my_encounter["my_attendance"] is not None, "my_attendance no debe ser null"
        assert my_encounter["my_attendance"]["status"] == "CONFIRMED", "Debe mostrar el estado correcto de Gabriel"
        
    finally:
        db.close()

def test_encounter_detail_includes_my_attendance(test_users):
    """
    GET /api/encounters/{id} debe incluir my_attendance del usuario actual
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Encuentro Detail Test",
            theme="Tema",
            date=date(2026, 9, 20),
            time=time(19, 0),
            location="Salon",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Crear asistencia de Gabriel
        att = Attendance(encounter_id=encounter.id, user_id=test_users["participant1"].id, status="PENDING")
        db.add(att)
        db.commit()
        
        # Login como Gabriel
        cookies = login_user("gabriel@test.com", "gabriel123")
        
        # Obtener detalle
        response = client.get(f"/api/encounters/{encounter.id}", cookies=cookies)
        assert response.status_code == 200
        data = response.json()
        
        assert "my_attendance" in data
        assert data["my_attendance"]["status"] == "PENDING"
        assert data["my_attendance"]["user_id"] == test_users["participant1"].id
        
    finally:
        db.close()

def test_my_attendance_shows_only_current_user(test_users):
    """
    my_attendance debe mostrar SOLO la asistencia del usuario logueado, no de otros
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Test Privacidad",
            theme="Privacidad",
            date=date(2026, 9, 25),
            time=time(17, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Gabriel confirmó, Maria no
        att1 = Attendance(encounter_id=encounter.id, user_id=test_users["participant1"].id, status="CONFIRMED")
        att2 = Attendance(encounter_id=encounter.id, user_id=test_users["participant2"].id, status="PENDING")
        db.add_all([att1, att2])
        db.commit()
        
        # Login como Maria
        cookies_maria = login_user("maria@test.com", "maria123")
        response = client.get(f"/api/encounters/{encounter.id}", cookies=cookies_maria)
        assert response.status_code == 200
        data = response.json()
        
        # Maria debe ver SU asistencia (PENDING), no la de Gabriel
        assert data["my_attendance"]["status"] == "PENDING"
        assert data["my_attendance"]["user_id"] == test_users["participant2"].id
        
        # Login como Gabriel
        cookies_gabriel = login_user("gabriel@test.com", "gabriel123")
        response = client.get(f"/api/encounters/{encounter.id}", cookies=cookies_gabriel)
        assert response.status_code == 200
        data = response.json()
        
        # Gabriel debe ver SU asistencia (CONFIRMED)
        assert data["my_attendance"]["status"] == "CONFIRMED"
        assert data["my_attendance"]["user_id"] == test_users["participant1"].id
        
    finally:
        db.close()

# ═══════════════════════════════════════════════════════════════
# TESTS: Reflexiones con ruta correcta
# ═══════════════════════════════════════════════════════════════

def test_create_reflection_correct_route(test_users):
    """
    POST /api/encounters/{encounter_id}/reflections debe funcionar correctamente
    """
    db = SessionLocal()
    try:
        # Crear encuentro publicado
        encounter = Encounter(
            title="Encuentro Reflexion",
            theme="Tema",
            date=date(2026, 8, 1),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Login
        cookies = login_user("gabriel@test.com", "gabriel123")
        
        # Crear reflexión usando la ruta correcta
        reflection_data = {
            "content": "Esta es mi reflexión de prueba",
            "is_anonymous": False
        }
        
        response = client.post(
            f"/api/encounters/{encounter.id}/reflections",
            json=reflection_data,
            cookies=cookies
        )
        
        assert response.status_code == 201, f"Error: {response.text}"
        data = response.json()
        assert data["content"] == reflection_data["content"]
        assert data["is_anonymous"] is False
        assert data["encounter_id"] == encounter.id
        
    finally:
        db.close()

def test_create_anonymous_reflection(test_users):
    """
    Las reflexiones anónimas no deben exponer user_id ni user
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Encuentro Anon",
            theme="Tema",
            date=date(2026, 8, 5),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        cookies = login_user("gabriel@test.com", "gabriel123")
        
        # Crear reflexión anónima
        reflection_data = {
            "content": "Reflexión anónima de prueba",
            "is_anonymous": True
        }
        
        response = client.post(
            f"/api/encounters/{encounter.id}/reflections",
            json=reflection_data,
            cookies=cookies
        )
        
        assert response.status_code == 201
        data = response.json()
        assert data["is_anonymous"] is True
        assert data["user_id"] is None, "user_id debe ser None en reflexiones anónimas"
        assert data["user"] is None, "user debe ser None en reflexiones anónimas"
        
    finally:
        db.close()

def test_get_reflections_from_encounter(test_users):
    """
    GET /api/encounters/{encounter_id}/reflections debe listar reflexiones aprobadas
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Encuentro Lista",
            theme="Tema",
            date=date(2026, 8, 10),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Crear reflexiones (1 aprobada, 1 no aprobada)
        refl1 = Reflection(
            encounter_id=encounter.id,
            user_id=test_users["participant1"].id,
            content="Reflexión aprobada",
            is_anonymous=False,
            is_approved=True
        )
        refl2 = Reflection(
            encounter_id=encounter.id,
            user_id=test_users["participant2"].id,
            content="Reflexión pendiente",
            is_anonymous=False,
            is_approved=False
        )
        db.add_all([refl1, refl2])
        db.commit()
        
        cookies = login_user("gabriel@test.com", "gabriel123")
        
        # Obtener reflexiones
        response = client.get(f"/api/encounters/{encounter.id}/reflections", cookies=cookies)
        assert response.status_code == 200
        reflections = response.json()
        
        # Solo debe listar la aprobada (participantes no ven is_approved)
        assert len(reflections) == 1
        assert reflections[0]["content"] == "Reflexión aprobada"
        
    finally:
        db.close()

# ═══════════════════════════════════════════════════════════════
# TESTS: Seguridad de Asistencia
# ═══════════════════════════════════════════════════════════════

def test_attendance_endpoint_shows_all_for_admin(test_users):
    """
    GET /api/encounters/{id}/attendance debe mostrar TODOS los registros para ADMIN
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Test Admin Attendance",
            theme="Tema",
            date=date(2026, 9, 10),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Crear múltiples asistencias
        att1 = Attendance(encounter_id=encounter.id, user_id=test_users["participant1"].id, status="CONFIRMED")
        att2 = Attendance(encounter_id=encounter.id, user_id=test_users["participant2"].id, status="PENDING")
        db.add_all([att1, att2])
        db.commit()
        
        # Login como admin
        cookies_admin = login_user("admin@test.com", "admin123")
        response = client.get(f"/api/encounters/{encounter.id}/attendance", cookies=cookies_admin)
        
        assert response.status_code == 200
        attendances = response.json()
        assert len(attendances) == 2, "Admin debe ver todos los registros"
        
    finally:
        db.close()

def test_my_attendance_update_only_affects_current_user(test_users):
    """
    PUT /api/encounters/{id}/attendance/me debe actualizar SOLO la asistencia del usuario logueado
    """
    db = SessionLocal()
    try:
        # Crear encuentro
        encounter = Encounter(
            title="Test Update",
            theme="Tema",
            date=date(2026, 9, 15),
            time=time(18, 0),
            location="Capilla",
            is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Crear asistencias
        att1 = Attendance(encounter_id=encounter.id, user_id=test_users["participant1"].id, status="PENDING")
        att2 = Attendance(encounter_id=encounter.id, user_id=test_users["participant2"].id, status="PENDING")
        db.add_all([att1, att2])
        db.commit()
        
        # Gabriel confirma su asistencia
        cookies_gabriel = login_user("gabriel@test.com", "gabriel123")
        response = client.put(
            f"/api/encounters/{encounter.id}/attendance/me",
            json={"status": "CONFIRMED"},
            cookies=cookies_gabriel
        )
        
        assert response.status_code == 200
        
        # Verificar en la BD
        db.refresh(att1)
        db.refresh(att2)
        
        assert att1.status == "CONFIRMED", "Gabriel debe tener CONFIRMED"
        assert att2.status == "PENDING", "Maria debe seguir en PENDING (no afectada)"
        
    finally:
        db.close()

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
