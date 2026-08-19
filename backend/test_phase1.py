import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def run_tests():
    print("--- INICIANDO PRUEBAS DE VERIFICACIÓN FASE 1 ---")
    session = requests.Session()
    
    # 1. Test registration
    print("\n1. Probando registro de usuario...")
    reg_payload = {
        "first_name": "Luis",
        "last_name": "Perez",
        "email": "luis@sumacsonqo.org",
        "password": "password123"
    }
    r = session.post(f"{BASE_URL}/auth/register", json=reg_payload)
    if r.status_code == 201:
        print("[OK] Registro exitoso!")
    elif r.status_code == 400 and "ya está registrado" in r.text:
        print("[OK] Registro omitido (usuario ya registrado).")
    else:
        print(f"[FAIL] Error al registrar: {r.status_code} - {r.text}")
        return

    # 2. Test login (Participant)
    print("\n2. Probando login del participante...")
    login_payload = {
        "first_name": "Luis",
        "last_name": "Perez",
        "email": "luis@sumacsonqo.org",
        "password": "password123"
    }
    r = session.post(f"{BASE_URL}/auth/login", json=login_payload)
    if r.status_code == 200:
        print("[OK] Login exitoso!")
        cookie = session.cookies.get("access_token")
        if cookie:
            print("[OK] Cookie access_token configurada correctamente en HttpOnly.")
        else:
            print("[FAIL] Cookie access_token no encontrada.")
            return
    else:
        print(f"[FAIL] Error al iniciar sesión: {r.status_code} - {r.text}")
        return

    # 3. Test /me endpoint (Participant)
    print("\n3. Probando endpoint /me...")
    r = session.get(f"{BASE_URL}/auth/me")
    if r.status_code == 200:
        user_info = r.json()
        print(f"[OK] Endpoint /me exitoso! Rol: {user_info.get('role')}")
        participant_id = user_info.get("id")
    else:
        print(f"[FAIL] Error en /me: {r.status_code} - {r.text}")
        return

    # 4. Test update profile
    print("\n4. Probando actualización de perfil...")
    update_payload = {
        "first_name": "Luis Alberto",
        "last_name": "Perez Gomez",
        "email": "luis@sumacsonqo.org"
    }
    r = session.put(f"{BASE_URL}/auth/profile", json=update_payload)
    if r.status_code == 200:
        print("[OK] Perfil actualizado exitosamente!")
    else:
        print(f"[FAIL] Error al actualizar perfil: {r.status_code} - {r.text}")
        return

    # 5. Test Access Control protection for Admin endpoints
    print("\n5. Probando protección ADMIN...")
    r = session.get(f"{BASE_URL}/admin/users")
    if r.status_code == 403:
        print("[OK] Acceso denegado correctamente para participante a ruta admin!")
    else:
        print(f"[FAIL] Falló seguridad: participante obtuvo acceso ({r.status_code})")
        return

    # 6. Admin Login
    print("\n6. Iniciando sesión como ADMIN...")
    admin_session = requests.Session()
    admin_login_payload = {
        "first_name": "Admin",
        "last_name": "Uno",
        "email": "admin1@sumacsonqo.org",
        "password": "admin123"
    }
    r = admin_session.post(f"{BASE_URL}/auth/login", json=admin_login_payload)
    if r.status_code == 200:
        print("[OK] Login admin exitoso!")
    else:
        print(f"[FAIL] Error en login admin: {r.status_code} - {r.text}")
        return

    # 7. Get user list (Admin only)
    print("\n7. Obteniendo lista de usuarios como ADMIN...")
    r = admin_session.get(f"{BASE_URL}/admin/users")
    if r.status_code == 200:
        users = r.json()
        print(f"[OK] Lista de usuarios obtenida exitosamente! ({len(users)} usuarios)")
    else:
        print(f"[FAIL] Error al listar usuarios: {r.status_code} - {r.text}")
        return

    # 8. Promote user to ADMIN
    print(f"\n8. Promoviendo participante '{reg_payload['email']}' a ADMIN...")
    r = admin_session.put(f"{BASE_URL}/admin/users/{participant_id}/role", json={"role": "ADMIN"})
    if r.status_code == 200:
        print("[OK] Usuario promovido exitosamente!")
    else:
        print(f"[FAIL] Error al promover usuario: {r.status_code} - {r.text}")
        return

    # Verify promotion by fetching /me on participant session
    print("Verificando nuevo rol en el participante...")
    r = session.get(f"{BASE_URL}/auth/me")
    if r.status_code == 200 and r.json().get("role") == "ADMIN":
        print("[OK] El rol del participante ahora es ADMIN!")
    else:
        print(f"[FAIL] Error en actualización de rol: {r.status_code} - {r.text}")
        return

    # 9. Test safety constraint: Cannot demote the last admin
    print("\n9. Probando regla de seguridad del último administrador...")
    # First, let's demote the original admin1
    admin_user_id = 1  # Admin 1
    # Demote admin 2 & 3 first
    r = admin_session.put(f"{BASE_URL}/admin/users/2/role", json={"role": "PARTICIPANT"})
    r = admin_session.put(f"{BASE_URL}/admin/users/3/role", json={"role": "PARTICIPANT"})
    # Demote participant-promoted-to-admin back to participant
    r = admin_session.put(f"{BASE_URL}/admin/users/{participant_id}/role", json={"role": "PARTICIPANT"})
    
    # Now try to demote the final remaining admin (admin 1)
    r = admin_session.put(f"{BASE_URL}/admin/users/1/role", json={"role": "PARTICIPANT"})
    if r.status_code == 400 and "único administrador activo" in r.json().get("detail", ""):
        print("[OK] Regla de protección del último administrador funciona perfectamente!")
    else:
        print(f"[FAIL] Falló regla de seguridad: El sistema permitió quedarse sin administradores! ({r.status_code} - {r.text})")
        return

    # 10. Logout test
    print("\n10. Probando cierre de sesión...")
    r = session.post(f"{BASE_URL}/auth/logout")
    if r.status_code == 200:
        print("[OK] Cierre de sesión exitoso!")
        # Fetching /me should now fail
        r = session.get(f"{BASE_URL}/auth/me")
        if r.status_code == 401:
            print("[OK] Acceso denegado correctamente después de cerrar sesión.")
        else:
            print("[FAIL] Sesión sigue activa después de cerrar sesión.")
            return
    else:
        print(f"[FAIL] Error en logout: {r.status_code} - {r.text}")
        return

    print("\n*** TODOS LOS TESTS DE LA FASE 1 PASARON CON ÉXITO! ***")

if __name__ == "__main__":
    run_tests()
