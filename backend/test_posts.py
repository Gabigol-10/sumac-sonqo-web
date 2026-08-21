"""
Tests para el módulo de Comunidad (Posts y Comentarios) incluyendo Posts Destacados (Avisos)
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.database import Base, engine, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.models.post import Post, Comment

client = TestClient(app)

# Setup and Teardown
@pytest.fixture(scope="function", autouse=True)
def setup_database():
    """Recreate database schema before each test"""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    # Cleanup after each test
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def db_session():
    """Provide a clean database session for each test"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture(scope="function")
def test_users(db_session):
    """Create test users: 1 admin and 2 participants"""
    admin = User(
        first_name="Admin",
        last_name="Test",
        email="admin@test.com",
        hashed_password=get_password_hash("admin123"),
        role="ADMIN",
        is_active=True
    )
    participant1 = User(
        first_name="Gabriel",
        last_name="Test",
        email="gabriel@test.com",
        hashed_password=get_password_hash("gabriel123"),
        role="PARTICIPANT",
        is_active=True
    )
    participant2 = User(
        first_name="Maria",
        last_name="Test",
        email="maria@test.com",
        hashed_password=get_password_hash("maria123"),
        role="PARTICIPANT",
        is_active=True
    )
    
    db_session.add_all([admin, participant1, participant2])
    db_session.commit()
    db_session.refresh(admin)
    db_session.refresh(participant1)
    db_session.refresh(participant2)
    
    return {
        "admin": admin,
        "participant1": participant1,
        "participant2": participant2
    }

def login_user(email, password):
    """Helper function to login and get auth cookie"""
    response = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert response.status_code == 200
    return response.cookies

# ═══════════════════════════════════════════════════════════════
# TESTS: POSTS (Publicaciones)
# ═══════════════════════════════════════════════════════════════

def test_create_post_as_participant(test_users):
    """Un participante puede crear un post normal (no destacado)"""
    cookies = login_user("gabriel@test.com", "gabriel123")
    
    response = client.post(
        "/api/posts",
        json={"content": "¡Hola comunidad! Feliz de estar aquí ❤️"},
        cookies=cookies
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["content"] == "¡Hola comunidad! Feliz de estar aquí ❤️"
    assert data["user_id"] == test_users["participant1"].id
    assert data["is_pinned"] is False  # Por defecto no está destacado

def test_get_all_posts(test_users, db_session):
    """Cualquier usuario autenticado puede listar todos los posts"""
    # Crear algunos posts
    post1 = Post(user_id=test_users["participant1"].id, content="Post 1", is_pinned=False)
    post2 = Post(user_id=test_users["admin"].id, content="Aviso oficial", is_pinned=True)
    db_session.add_all([post1, post2])
    db_session.commit()
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.get("/api/posts", cookies=cookies)
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 2

def test_get_only_pinned_posts(test_users, db_session):
    """Filtrar solo posts destacados (avisos)"""
    # Crear posts mixtos
    post1 = Post(user_id=test_users["participant1"].id, content="Post normal", is_pinned=False)
    post2 = Post(user_id=test_users["admin"].id, content="Aviso 1", is_pinned=True)
    post3 = Post(user_id=test_users["admin"].id, content="Aviso 2", is_pinned=True)
    db_session.add_all([post1, post2, post3])
    db_session.commit()
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.get("/api/posts?pinned=true", cookies=cookies)
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert all(post["is_pinned"] is True for post in data)

def test_participant_can_delete_own_post(test_users, db_session):
    """Un participante puede eliminar su propio post"""
    post = Post(user_id=test_users["participant1"].id, content="Mi post", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.delete(f"/api/posts/{post.id}", cookies=cookies)
    
    assert response.status_code == 200
    assert response.json()["message"] == "Publicación eliminada exitosamente"

def test_participant_cannot_delete_others_post(test_users, db_session):
    """Un participante NO puede eliminar el post de otro usuario"""
    post = Post(user_id=test_users["participant2"].id, content="Post de Maria", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.delete(f"/api/posts/{post.id}", cookies=cookies)
    
    assert response.status_code == 403
    assert "permisos" in response.json()["detail"].lower()

def test_admin_can_delete_any_post(test_users, db_session):
    """Un admin puede eliminar cualquier post"""
    post = Post(user_id=test_users["participant1"].id, content="Post de Gabriel", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("admin@test.com", "admin123")
    response = client.delete(f"/api/posts/{post.id}", cookies=cookies)
    
    assert response.status_code == 200

# ═══════════════════════════════════════════════════════════════
# TESTS: POST PINNING (Destacar Posts como Avisos)
# ═══════════════════════════════════════════════════════════════

def test_admin_can_pin_post(test_users, db_session):
    """Un admin puede marcar un post como destacado"""
    post = Post(user_id=test_users["participant1"].id, content="Post importante", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("admin@test.com", "admin123")
    response = client.put(
        f"/api/posts/{post.id}/pin",
        json={"is_pinned": True},
        cookies=cookies
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["is_pinned"] is True

def test_admin_can_unpin_post(test_users, db_session):
    """Un admin puede quitar el destacado de un post"""
    post = Post(user_id=test_users["admin"].id, content="Aviso temporal", is_pinned=True)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("admin@test.com", "admin123")
    response = client.put(
        f"/api/posts/{post.id}/pin",
        json={"is_pinned": False},
        cookies=cookies
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["is_pinned"] is False

def test_participant_cannot_pin_post(test_users, db_session):
    """Un participante NO puede destacar un post (solo admin)"""
    post = Post(user_id=test_users["participant1"].id, content="Mi post", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.put(
        f"/api/posts/{post.id}/pin",
        json={"is_pinned": True},
        cookies=cookies
    )
    
    assert response.status_code == 403
    assert "permisos" in response.json()["detail"].lower()

# ═══════════════════════════════════════════════════════════════
# TESTS: COMMENTS (Comentarios)
# ═══════════════════════════════════════════════════════════════

def test_create_comment_on_post(test_users, db_session):
    """Cualquier usuario puede comentar en un post"""
    post = Post(user_id=test_users["admin"].id, content="Post con comentarios", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.post(
        f"/api/posts/{post.id}/comments",
        json={"content": "¡Excelente reflexión!"},
        cookies=cookies
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["content"] == "¡Excelente reflexión!"
    assert data["post_id"] == post.id

def test_participant_can_delete_own_comment(test_users, db_session):
    """Un participante puede eliminar su propio comentario"""
    post = Post(user_id=test_users["admin"].id, content="Post", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    comment = Comment(
        post_id=post.id,
        user_id=test_users["participant1"].id,
        content="Mi comentario"
    )
    db_session.add(comment)
    db_session.commit()
    db_session.refresh(comment)
    
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.delete(f"/api/posts/comments/{comment.id}", cookies=cookies)
    
    assert response.status_code == 200

def test_post_author_can_delete_comment_on_their_post(test_users, db_session):
    """El autor del post puede eliminar comentarios en su propia publicación"""
    post = Post(user_id=test_users["participant1"].id, content="Mi post", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    comment = Comment(
        post_id=post.id,
        user_id=test_users["participant2"].id,
        content="Comentario de Maria"
    )
    db_session.add(comment)
    db_session.commit()
    db_session.refresh(comment)
    
    # Gabriel (autor del post) puede eliminar el comentario de Maria
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.delete(f"/api/posts/comments/{comment.id}", cookies=cookies)
    
    assert response.status_code == 200

def test_participant_cannot_delete_others_comment_on_others_post(test_users, db_session):
    """Un participante NO puede eliminar el comentario de otro en un post ajeno"""
    post = Post(user_id=test_users["admin"].id, content="Post del admin", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    comment = Comment(
        post_id=post.id,
        user_id=test_users["participant2"].id,
        content="Comentario de Maria"
    )
    db_session.add(comment)
    db_session.commit()
    db_session.refresh(comment)
    
    # Gabriel intenta eliminar el comentario de Maria en el post del admin
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.delete(f"/api/posts/comments/{comment.id}", cookies=cookies)
    
    assert response.status_code == 403

def test_admin_can_delete_any_comment(test_users, db_session):
    """Un admin puede eliminar cualquier comentario"""
    post = Post(user_id=test_users["participant1"].id, content="Post", is_pinned=False)
    db_session.add(post)
    db_session.commit()
    db_session.refresh(post)
    
    comment = Comment(
        post_id=post.id,
        user_id=test_users["participant2"].id,
        content="Comentario"
    )
    db_session.add(comment)
    db_session.commit()
    db_session.refresh(comment)
    
    cookies = login_user("admin@test.com", "admin123")
    response = client.delete(f"/api/posts/comments/{comment.id}", cookies=cookies)
    
    assert response.status_code == 200

# ═══════════════════════════════════════════════════════════════
# TESTS: EDGE CASES
# ═══════════════════════════════════════════════════════════════

def test_cannot_pin_nonexistent_post(test_users):
    """Intentar destacar un post inexistente devuelve 404"""
    cookies = login_user("admin@test.com", "admin123")
    response = client.put(
        "/api/posts/99999/pin",
        json={"is_pinned": True},
        cookies=cookies
    )
    
    assert response.status_code == 404

def test_cannot_comment_on_nonexistent_post(test_users):
    """Intentar comentar en un post inexistente devuelve 404"""
    cookies = login_user("gabriel@test.com", "gabriel123")
    response = client.post(
        "/api/posts/99999/comments",
        json={"content": "Comentario"},
        cookies=cookies
    )
    
    assert response.status_code == 404

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
