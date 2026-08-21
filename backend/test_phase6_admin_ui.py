"""
Tests para la Fase 6: Panel de Administradores
Validaciones de reglas de negocio y permisos
"""

import pytest
from fastapi.testclient import TestClient
from datetime import date, time
from app.main import app
from app.database.database import Base, engine, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.models.encounter import Encounter
from app.models.activity import Activity
from app.models.attendance import Attendance
from app.models.reflection import Reflection
from app.models.survey import Survey, SurveyResponse
from app.models.post import Post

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
        admin1 = User(
            first_name="Admin", last_name="One", email="admin1@test.com",
            hashed_password=get_password_hash("admin123"), role="ADMIN", is_active=True
        )
        admin2 = User(
            first_name="Admin", last_name="Two", email="admin2@test.com",
            hashed_password=get_password_hash("admin123"), role="ADMIN", is_active=True
        )
        participant = User(
            first_name="Gabriel", last_name="Test", email="gabriel@test.com",
            hashed_password=get_password_hash("gabriel123"), role="PARTICIPANT", is_active=True
        )
        
        db.add_all([admin1, admin2, participant])
        db.commit()
        db.refresh(admin1)
        db.refresh(admin2)
        db.refresh(participant)
        
        return {"admin1": admin1, "admin2": admin2, "participant": participant}
    finally:
        db.close()

def login_user(email, password):
    """Helper to login and get cookies"""
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response.cookies

# ═══════════════════════════════════════════════════════════════
# TESTS: Regla de mínimo 1 admin activo
# ═══════════════════════════════════════════════════════════════

def test_cannot_degrade_last_admin(test_users):
    """
    No se puede degradar al último administrador activo
    """
    db = SessionLocal()
    try:
        # Desactivar admin2 para que solo quede admin1 activo
        admin2 = db.query(User).filter(User.id == test_users["admin2"].id).first()
        admin2.is_active = False
        db.commit()
        
        # Login como admin1
        cookies = login_user("admin1@test.com", "admin123")
        
        # Intentar degradar admin1 (el último activo)
        response = client.put(
            f"/api/admin/users/{test_users['admin1'].id}/role",
            json={"role": "PARTICIPANT"},
            cookies=cookies
        )
        
        assert response.status_code == 400
        detail = response.json()["detail"].lower()
        assert ("último administrador activo" in detail or "único administrador activo" in detail)
        
        # Verificar que no cambió en la BD
        db.refresh(admin2)
        admin1 = db.query(User).filter(User.id == test_users["admin1"].id).first()
        assert admin1.role == "ADMIN"
        
    finally:
        db.close()

def test_cannot_deactivate_last_admin(test_users):
    """
    No se puede desactivar al último administrador activo
    """
    db = SessionLocal()
    try:
        # Desactivar admin2
        admin2 = db.query(User).filter(User.id == test_users["admin2"].id).first()
        admin2.is_active = False
        db.commit()
        
        # Login como admin1
        cookies = login_user("admin1@test.com", "admin123")
        
        # Intentar desactivar admin1 (el último activo)
        response = client.put(
            f"/api/admin/users/{test_users['admin1'].id}/status",
            json={"is_active": False},
            cookies=cookies
        )
        
        assert response.status_code == 400
        detail = response.json()["detail"].lower()
        assert ("último administrador activo" in detail or "único administrador activo" in detail)
        
        # Verificar que sigue activo
        admin1 = db.query(User).filter(User.id == test_users["admin1"].id).first()
        assert admin1.is_active is True
        
    finally:
        db.close()

def test_can_degrade_admin_when_multiple_active(test_users):
    """
    Se puede degradar un admin si hay más de uno activo
    """
    # Login como admin1
    cookies = login_user("admin1@test.com", "admin123")
    
    # Degradar admin2 (hay 2 activos)
    response = client.put(
        f"/api/admin/users/{test_users['admin2'].id}/role",
        json={"role": "PARTICIPANT"},
        cookies=cookies
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["role"] == "PARTICIPANT"

def test_can_deactivate_admin_when_multiple_active(test_users):
    """
    Se puede desactivar un admin si hay más de uno activo
    """
    # Login como admin1
    cookies = login_user("admin1@test.com", "admin123")
    
    # Desactivar admin2 (hay 2 activos)
    response = client.put(
        f"/api/admin/users/{test_users['admin2'].id}/status",
        json={"is_active": False},
        cookies=cookies
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["is_active"] is False

# ═══════════════════════════════════════════════════════════════
# TESTS: Usuario desactivado (is_active=False)
# ═══════════════════════════════════════════════════════════════

def test_deactivated_user_cannot_login(test_users):
    """
    Un usuario desactivado no puede iniciar sesión
    """
    db = SessionLocal()
    try:
        # Desactivar participante
        participant = db.query(User).filter(User.id == test_users["participant"].id).first()
        participant.is_active = False
        db.commit()
        
        # Intentar login
        response = client.post(
            "/api/auth/login",
            json={"email": "gabriel@test.com", "password": "gabriel123"}
        )
        
        assert response.status_code == 400
        assert "inactivo" in response.json()["detail"].lower()
        
    finally:
        db.close()

def test_deactivated_user_cannot_use_existing_token(test_users):
    """
    Si un usuario tiene token válido pero es desactivado, no puede usarlo
    """
    # Login primero
    cookies = login_user("gabriel@test.com", "gabriel123")
    
    # Verificar que funciona
    response = client.get("/api/auth/me", cookies=cookies)
    assert response.status_code == 200
    
    # Desactivar usuario
    db = SessionLocal()
    try:
        participant = db.query(User).filter(User.id == test_users["participant"].id).first()
        participant.is_active = False
        db.commit()
    finally:
        db.close()
    
    # Intentar usar el mismo token
    response = client.get("/api/auth/me", cookies=cookies)
    assert response.status_code == 401  # get_current_user valida is_active

# ═══════════════════════════════════════════════════════════════
# TESTS: Encuestas con votos no se pueden editar/eliminar
# ═══════════════════════════════════════════════════════════════

def test_cannot_edit_survey_with_votes(test_users):
    """
    No se puede editar una encuesta que ya tiene votos
    """
    db = SessionLocal()
    try:
        # Crear encuesta
        survey = Survey(
            question="¿Te gusta este test?",
            options=["Sí", "No"],
            is_active=True
        )
        db.add(survey)
        db.commit()
        db.refresh(survey)
        
        # Agregar un voto
        vote = SurveyResponse(
            survey_id=survey.id,
            user_id=test_users["participant"].id,
            selected_option="Sí"
        )
        db.add(vote)
        db.commit()
        
        # Login como admin
        cookies = login_user("admin1@test.com", "admin123")
        
        # Intentar editar
        response = client.put(
            f"/api/surveys/{survey.id}",
            json={"question": "Nueva pregunta", "options": ["A", "B"]},
            cookies=cookies
        )
        
        assert response.status_code == 400
        assert "tiene votos" in response.json()["detail"].lower()
        
    finally:
        db.close()

def test_cannot_delete_survey_with_votes(test_users):
    """
    No se puede eliminar una encuesta que ya tiene votos
    """
    db = SessionLocal()
    try:
        # Crear encuesta con voto
        survey = Survey(
            question="¿Eliminar esto?",
            options=["Sí", "No"],
            is_active=True
        )
        db.add(survey)
        db.commit()
        db.refresh(survey)
        
        vote = SurveyResponse(
            survey_id=survey.id,
            user_id=test_users["participant"].id,
            selected_option="No"
        )
        db.add(vote)
        db.commit()
        
        # Login como admin
        cookies = login_user("admin1@test.com", "admin123")
        
        # Intentar eliminar
        response = client.delete(f"/api/surveys/{survey.id}", cookies=cookies)
        
        assert response.status_code == 400
        assert "tiene votos" in response.json()["detail"].lower()
        
    finally:
        db.close()

def test_can_edit_survey_without_votes(test_users):
    """
    Se puede editar una encuesta sin votos
    """
    db = SessionLocal()
    try:
        # Crear encuesta SIN votos
        survey = Survey(
            question="¿Pregunta original?",
            options=["A", "B"],
            is_active=True
        )
        db.add(survey)
        db.commit()
        db.refresh(survey)
        
        # Login como admin
        cookies = login_user("admin1@test.com", "admin123")
        
        # Editar
        response = client.put(
            f"/api/surveys/{survey.id}",
            json={"question": "¿Pregunta editada?", "options": ["X", "Y", "Z"]},
            cookies=cookies
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["question"] == "¿Pregunta editada?"
        assert data["options"] == ["X", "Y", "Z"]
        
    finally:
        db.close()

def test_can_delete_survey_without_votes(test_users):
    """
    Se puede eliminar una encuesta sin votos
    """
    db = SessionLocal()
    try:
        # Crear encuesta SIN votos
        survey = Survey(
            question="¿Borrar?",
            options=["Sí", "No"],
            is_active=True
        )
        db.add(survey)
        db.commit()
        db.refresh(survey)
        
        # Login como admin
        cookies = login_user("admin1@test.com", "admin123")
        
        # Eliminar
        response = client.delete(f"/api/surveys/{survey.id}", cookies=cookies)
        
        assert response.status_code == 200
        assert "eliminada" in response.json()["message"].lower()
        
        # Verificar que se eliminó
        db_survey = db.query(Survey).filter(Survey.id == survey.id).first()
        assert db_survey is None
        
    finally:
        db.close()

# ═══════════════════════════════════════════════════════════════
# TESTS: Permisos de endpoints admin
# ═══════════════════════════════════════════════════════════════

def test_participant_cannot_access_admin_stats(test_users):
    """
    PARTICIPANT no puede acceder a estadísticas de admin
    """
    cookies = login_user("gabriel@test.com", "gabriel123")
    
    response = client.get("/api/admin/stats", cookies=cookies)
    assert response.status_code == 403

def test_participant_cannot_manage_users(test_users):
    """
    PARTICIPANT no puede modificar roles o estados de usuarios
    """
    cookies = login_user("gabriel@test.com", "gabriel123")
    
    # Intentar cambiar rol
    response = client.put(
        f"/api/admin/users/{test_users['admin1'].id}/role",
        json={"role": "PARTICIPANT"},
        cookies=cookies
    )
    assert response.status_code == 403
    
    # Intentar cambiar estado
    response = client.put(
        f"/api/admin/users/{test_users['admin1'].id}/status",
        json={"is_active": False},
        cookies=cookies
    )
    assert response.status_code == 403

def test_admin_can_see_all_users(test_users):
    """
    ADMIN puede ver todos los usuarios
    """
    cookies = login_user("admin1@test.com", "admin123")
    
    response = client.get("/api/admin/users", cookies=cookies)
    assert response.status_code == 200
    users = response.json()
    assert len(users) == 3  # admin1, admin2, participant

def test_admin_can_promote_participant(test_users):
    """
    ADMIN puede promover PARTICIPANT a ADMIN
    """
    cookies = login_user("admin1@test.com", "admin123")
    
    response = client.put(
        f"/api/admin/users/{test_users['participant'].id}/role",
        json={"role": "ADMIN"},
        cookies=cookies
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["role"] == "ADMIN"

# ═══════════════════════════════════════════════════════════════
# TESTS: Estadísticas de admin
# ═══════════════════════════════════════════════════════════════

def test_admin_stats_calculation(test_users):
    """
    Las estadísticas se calculan correctamente
    """
    db = SessionLocal()
    try:
        # Crear datos de prueba
        encounter = Encounter(
            title="Test", theme="Theme", date=date(2026, 9, 1),
            time=time(18, 0), location="Capilla", is_published=True
        )
        db.add(encounter)
        db.commit()
        db.refresh(encounter)
        
        # Actividad
        activity = Activity(
            encounter_id=encounter.id, title="Actividad 1",
            description="Test", due_date=date(2026, 9, 5), status="PENDING"
        )
        db.add(activity)
        
        # Encuesta activa
        survey = Survey(question="Test?", options=["A", "B"], is_active=True)
        db.add(survey)
        
        # Reflexión no aprobada
        reflection = Reflection(
            encounter_id=encounter.id, user_id=test_users["participant"].id,
            content="Test", is_anonymous=False, is_approved=False
        )
        db.add(reflection)
        
        # Post
        post = Post(
            user_id=test_users["participant"].id, content="Test post",
            is_pinned=False
        )
        db.add(post)
        
        db.commit()
        
        # Login como admin
        cookies = login_user("admin1@test.com", "admin123")
        
        # Obtener stats
        response = client.get("/api/admin/stats", cookies=cookies)
        assert response.status_code == 200
        
        stats = response.json()
        assert stats["total_participants"] == 1
        assert stats["total_admins"] == 2
        assert stats["total_encounters"] == 1
        assert stats["published_encounters"] == 1
        assert stats["draft_encounters"] == 0
        assert stats["active_activities"] == 1
        assert stats["active_surveys"] == 1
        assert stats["pending_reflections"] == 1
        assert stats["total_posts"] == 1
        
    finally:
        db.close()

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
