"""
Tests para el registro de usuarios con rol ADMIN:
1. Registro como ADMIN con código correcto → rol ADMIN
2. Registro como ADMIN con código incorrecto → 403 y NO se crea el usuario
3. Registro como ADMIN sin código → 403
4. Registro normal (sin rol) → PARTICIPANT
5. Rol inválido → 422 (validación pydantic)
6. El admin creado puede iniciar sesión y ver la lista de usuarios
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.database import Base, engine, SessionLocal
from app.core.config import settings
from app.models.user import User

client = TestClient(app)

ADMIN_CODE = settings.ADMIN_REGISTRATION_CODE


@pytest.fixture(scope="function", autouse=True)
def setup_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def _register_payload(**overrides):
    payload = {
        "first_name": "Test",
        "last_name": "Admin",
        "email": "nuevo@test.com",
        "password": "password123",
    }
    payload.update(overrides)
    return payload


def test_register_admin_with_valid_code():
    r = client.post("/api/auth/register", json=_register_payload(role="ADMIN", admin_code=ADMIN_CODE))
    assert r.status_code == 201, r.text
    assert r.json()["role"] == "ADMIN"


def test_register_admin_with_wrong_code():
    r = client.post("/api/auth/register", json=_register_payload(role="ADMIN", admin_code="codigo-falso"))
    assert r.status_code == 403
    # El usuario NO debe haberse creado
    db = SessionLocal()
    try:
        assert db.query(User).filter(User.email == "nuevo@test.com").first() is None
    finally:
        db.close()


def test_register_admin_without_code():
    r = client.post("/api/auth/register", json=_register_payload(role="ADMIN"))
    assert r.status_code == 403


def test_register_default_role_is_participant():
    r = client.post("/api/auth/register", json=_register_payload())
    assert r.status_code == 201, r.text
    assert r.json()["role"] == "PARTICIPANT"


def test_register_rejects_invalid_role():
    r = client.post("/api/auth/register", json=_register_payload(role="SUPERUSER"))
    assert r.status_code == 422


def test_admin_created_can_login_and_list_users():
    # Crear admin mediante registro con código
    r = client.post("/api/auth/register", json=_register_payload(role="ADMIN", admin_code=ADMIN_CODE))
    assert r.status_code == 201

    # Login con cookie
    r = client.post("/api/auth/login", json={"email": "nuevo@test.com", "password": "password123"})
    assert r.status_code == 200

    # Acceder al listado de usuarios (solo admins)
    r = client.get("/api/admin/users")
    assert r.status_code == 200
    users = r.json()
    assert any(u["email"] == "nuevo@test.com" and u["role"] == "ADMIN" for u in users)
