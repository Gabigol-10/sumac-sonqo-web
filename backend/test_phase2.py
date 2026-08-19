import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def run_tests():
    print("--- INICIANDO PRUEBAS DE VERIFICACIÓN FASE 2 ---")
    
    # 0. Setup Sessions
    admin_session = requests.Session()
    gabriel_session = requests.Session() # Participant 1
    teresa_session = requests.Session()   # Participant 2
    unauth_session = requests.Session()   # Unauthenticated
    
    # Log in users
    print("\n[Prep] Iniciando sesión para los usuarios de prueba...")
    
    # Admin 1
    r = admin_session.post(f"{BASE_URL}/auth/login", json={"email": "admin1@sumacsonqo.org", "first_name": "Admin", "last_name": "Uno", "password": "admin123"})
    assert r.status_code == 200, f"Error login admin1: {r.text}"
    
    # Gabriel (Participant 1)
    r = gabriel_session.post(f"{BASE_URL}/auth/login", json={"email": "gabriel@sumacsonqo.org", "first_name": "Gabriel", "last_name": "Gomez", "password": "gabriel123"})
    assert r.status_code == 200, f"Error login gabriel: {r.text}"
    
    # Teresa (Participant 2)
    r = teresa_session.post(f"{BASE_URL}/auth/login", json={"email": "teresa@sumacsonqo.org", "first_name": "Teresa", "last_name": "Chavez", "password": "teresa123"})
    assert r.status_code == 200, f"Error login teresa: {r.text}"
    
    print("[OK] Sesiones preparadas.")

    # ==========================================
    # MÓDULO 1: ENCUENTROS
    # ==========================================
    print("\n--- PROBANDO MÓDULO 1: ENCUENTROS ---")
    
    # 1. Crear encuentro NO publicado como ADMIN
    encounter_payload_1 = {
        "title": "Taller de Oración en Silencio",
        "theme": "El Silencio de Dios",
        "description": "Un encuentro íntimo para aprender a escuchar en el silencio.",
        "date": "2026-09-01",
        "time": "18:00:00",
        "location": "Capilla Principal",
        "is_published": False
    }
    r = admin_session.post(f"{BASE_URL}/encounters", json=encounter_payload_1)
    assert r.status_code == 201, f"Error al crear encuentro no publicado: {r.text}"
    encounter_unpublished = r.json()
    print("[OK] Encuentro no publicado creado exitosamente.")
    
    # 2. Crear encuentro SI publicado como ADMIN
    encounter_payload_2 = {
        "title": "Misa de Acción de Gracias",
        "theme": "El Corazón Agradecido",
        "description": "Comunidad unida en acción de gracias por los frutos recibidos.",
        "date": "2026-09-05",
        "time": "10:00:00",
        "location": "Altar Mayor",
        "is_published": True
    }
    r = admin_session.post(f"{BASE_URL}/encounters", json=encounter_payload_2)
    assert r.status_code == 201, f"Error al crear encuentro publicado: {r.text}"
    encounter_published = r.json()
    print("[OK] Encuentro publicado creado exitosamente.")
    
    # 3. Verificar inicialización automática de asistencia para el publicado
    # El admin puede ver la lista de asistencias del encuentro publicado
    r = admin_session.get(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance")
    assert r.status_code == 200, f"Error al consultar asistencia del encuentro publicado: {r.text}"
    attendance_records = r.json()
    # Debería haber registros para todos los usuarios activos
    assert len(attendance_records) >= 3, f"Se esperaban registros de asistencia, obtenidos: {len(attendance_records)}"
    for record in attendance_records:
        assert record["status"] == "PENDING", f"El estado inicial debe ser PENDING, se obtuvo: {record['status']}"
    print("[OK] Asistencia inicializada automáticamente en PENDING para el encuentro publicado.")
    
    # Verificar que NO se inicializó asistencia para el NO publicado
    r = admin_session.get(f"{BASE_URL}/encounters/{encounter_unpublished['id']}/attendance")
    assert r.status_code == 200, f"Error al consultar asistencia del no publicado: {r.text}"
    assert len(r.json()) == 0, f"No debería haber asistencia para encuentro no publicado, se obtuvo: {r.json()}"
    print("[OK] Asistencia no se inicializó para el encuentro no publicado.")
    
    # 4. Listar encuentros como PARTICIPANT
    r = gabriel_session.get(f"{BASE_URL}/encounters")
    assert r.status_code == 200, f"Error al listar encuentros como participante: {r.text}"
    participant_encounters = r.json()
    # Solo debe listar el publicado
    published_ids = [e["id"] for e in participant_encounters]
    assert encounter_published["id"] in published_ids, "El encuentro publicado debería estar en la lista."
    assert encounter_unpublished["id"] not in published_ids, "El encuentro no publicado NO debería listarse."
    print("[OK] Los participantes solo listan encuentros publicados.")
    
    # 5. Obtener encuentro no publicado por ID como PARTICIPANT
    r = gabriel_session.get(f"{BASE_URL}/encounters/{encounter_unpublished['id']}")
    assert r.status_code == 404, f"Se esperaba 404 para encuentro no publicado obtenido por participante, se obtuvo: {r.status_code}"
    print("[OK] Obtener encuentro no publicado por ID devuelve 404 para participantes.")
    
    # 6. Actualizar encuentro no publicado a publicado como ADMIN y verificar asistencia
    r = admin_session.put(f"{BASE_URL}/encounters/{encounter_unpublished['id']}", json={"is_published": True})
    assert r.status_code == 200, f"Error al actualizar encuentro: {r.text}"
    # Verificar asistencia ahora creada
    r = admin_session.get(f"{BASE_URL}/encounters/{encounter_unpublished['id']}/attendance")
    assert r.status_code == 200
    assert len(r.json()) >= 3, f"Asistencia debió ser inicializada al publicar el encuentro, se obtuvo: {len(r.json())}"
    print("[OK] Asistencia inicializada correctamente tras actualizar de no-publicado a publicado.")
    
    # 7. Intentar eliminar encuentro como participante
    r = gabriel_session.delete(f"{BASE_URL}/encounters/{encounter_published['id']}")
    assert r.status_code == 403, f"Se esperaba 403, obtenido: {r.status_code}"
    print("[OK] Participante no puede eliminar encuentros (403).")
    
    # 8. Unauthenticated access tests
    r = unauth_session.get(f"{BASE_URL}/encounters")
    assert r.status_code == 401, f"Se esperaba 401 para no autenticado, obtenido: {r.status_code}"
    print("[OK] No autenticado recibe 401.")

    # ==========================================
    # MÓDULO 2: ACTIVIDADES
    # ==========================================
    print("\n--- PROBANDO MÓDULO 2: ACTIVIDADES ---")
    
    # 1. Crear actividad asociada a un encuentro como ADMIN
    activity_payload = {
        "title": "Preparar Lecturas del Domingo",
        "description": "Coordinar la lectura del Antiguo Testamento y del Salmo.",
        "due_date": "2026-09-04",
        "status": "PENDING",
        "encounter_id": encounter_published["id"]
    }
    r = admin_session.post(f"{BASE_URL}/encounters/{encounter_published['id']}/activities", json=activity_payload)
    assert r.status_code == 201, f"Error al crear actividad: {r.text}"
    activity = r.json()
    print("[OK] Actividad creada exitosamente por el ADMIN.")
    
    # 2. Asignar participantes (Gabriel Gomez = id 4, Teresa Chavez = id 5)
    # Primero obtenemos Gabriel y Teresa para conocer sus IDs exactos
    r = admin_session.get(f"{BASE_URL}/admin/users")
    assert r.status_code == 200
    users = r.json()
    gabriel_id = next(u["id"] for u in users if u["email"] == "gabriel@sumacsonqo.org")
    teresa_id = next(u["id"] for u in users if u["email"] == "teresa@sumacsonqo.org")
    
    assign_payload = {
        "user_ids": [gabriel_id] # Solo asignamos a Gabriel primero
    }
    r = admin_session.post(f"{BASE_URL}/activities/{activity['id']}/assign", json=assign_payload)
    assert r.status_code == 200, f"Error al asignar: {r.text}"
    activity_assigned = r.json()
    assert len(activity_assigned["assignees"]) == 1, "Debería haber 1 asignado."
    assert activity_assigned["assignees"][0]["id"] == gabriel_id, "El asignado debe ser Gabriel."
    print("[OK] Actividad asignada exitosamente a Gabriel.")
    
    # 3. Probar sobreescritura completa (Full Overwrite) en /assign
    assign_payload_overwrite = {
        "user_ids": [teresa_id] # Sobreescribimos con Teresa
    }
    r = admin_session.post(f"{BASE_URL}/activities/{activity['id']}/assign", json=assign_payload_overwrite)
    assert r.status_code == 200
    activity_overwritten = r.json()
    assert len(activity_overwritten["assignees"]) == 1, "Debería haber 1 asignado."
    assert activity_overwritten["assignees"][0]["id"] == teresa_id, "Teresa debe ser la única asignada tras sobreescribir."
    print("[OK] Sobreescritura completa en asignación funciona correctamente.")
    
    # Reasignamos a ambos para pruebas posteriores
    admin_session.post(f"{BASE_URL}/activities/{activity['id']}/assign", json={"user_ids": [gabriel_id, teresa_id]})
    
    # 4. Obtener "mis actividades" (GET /api/users/me/activities)
    r = gabriel_session.get(f"{BASE_URL}/users/me/activities")
    assert r.status_code == 200, f"Error al obtener mis actividades: {r.text}"
    my_activities = r.json()
    my_activity_ids = [a["id"] for a in my_activities]
    assert activity["id"] in my_activity_ids, f"La actividad asignada (id={activity['id']}) debe estar en la lista de mis actividades."
    print("[OK] Endpoint 'mis actividades' devuelve las actividades correctas.")
    
    # Probar filtro por status
    r = gabriel_session.get(f"{BASE_URL}/users/me/activities?status=COMPLETED")
    assert r.status_code == 200
    completed_activities = r.json()
    assert all(a["status"] == "COMPLETED" for a in completed_activities), "Todas las actividades devueltas deben tener estado COMPLETED."
    print("[OK] Filtro por status funciona.")
    
    # 5. Actualizar estado por participante asignado (Gabriel)
    r = gabriel_session.put(f"{BASE_URL}/activities/{activity['id']}/status", json={"status": "IN_PROGRESS"})
    assert r.status_code == 200, f"Error al actualizar estado como asignado: {r.text}"
    assert r.json()["status"] == "IN_PROGRESS", "El estado debió cambiar a IN_PROGRESS."
    print("[OK] Participante asignado puede cambiar el estado de la actividad.")
    
    # 6. Intentar actualizar estado por participante NO asignado
    # Primero quitamos a Teresa para que sea una participante no asignada
    admin_session.post(f"{BASE_URL}/activities/{activity['id']}/assign", json={"user_ids": [gabriel_id]})
    # Ahora Teresa intenta cambiar el estado de la actividad (donde no está asignada)
    r = teresa_session.put(f"{BASE_URL}/activities/{activity['id']}/status", json={"status": "COMPLETED"})
    assert r.status_code == 403, f"Se esperaba 403 para participante no asignado modificando estado, obtenido: {r.status_code}"
    print("[OK] Participante no asignado recibe 403 al cambiar estado de actividad.")
    
    # 7. Intentar modificar detalles de la actividad como participante (PUT /activities/{id})
    r = gabriel_session.put(f"{BASE_URL}/activities/{activity['id']}", json={"title": "Hackeado"})
    assert r.status_code == 403
    print("[OK] Participante no puede modificar detalles administrativos de actividad (403).")
    
    # 8. Asignación a recurso inexistente
    r = admin_session.post(f"{BASE_URL}/activities/99999/assign", json={"user_ids": [gabriel_id]})
    assert r.status_code == 404, f"Se esperaba 404, obtenido: {r.status_code}"
    print("[OK] Asignación de actividad inexistente devuelve 404.")

    # ==========================================
    # MÓDULO 3: ASISTENCIA
    # ==========================================
    print("\n--- PROBANDO MÓDULO 3: ASISTENCIA ---")
    
    # 1. Obtener mi asistencia (Gabriel)
    r = gabriel_session.get(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance/me")
    assert r.status_code == 200, f"Error al obtener mi asistencia: {r.text}"
    my_att = r.json()
    assert my_att["status"] == "PENDING", f"Se esperaba PENDING, obtenido: {my_att['status']}"
    print("[OK] Participante consulta su propio registro de asistencia (inicialmente PENDING).")
    
    # 2. Confirmar asistencia propia (Gabriel -> CONFIRMED)
    r = gabriel_session.put(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance/me", json={"status": "CONFIRMED"})
    assert r.status_code == 200, f"Error al confirmar asistencia: {r.text}"
    assert r.json()["status"] == "CONFIRMED"
    print("[OK] Participante puede confirmar su asistencia.")
    
    # 3. Cancelar confirmación de asistencia propia (Gabriel -> PENDING)
    r = gabriel_session.put(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance/me", json={"status": "PENDING"})
    assert r.status_code == 200
    assert r.json()["status"] == "PENDING"
    print("[OK] Participante puede cancelar su confirmación (volver a PENDING).")
    
    # 4. Intentar marcar ATTENDED/ABSENT como participante (debe fallar)
    r = gabriel_session.put(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance/me", json={"status": "ATTENDED"})
    assert r.status_code == 400, f"Se esperaba 400 por estado inválido para participante, obtenido: {r.status_code}"
    print("[OK] Participante no puede auto-marcarse como ATTENDED (400).")
    
    # 5. Marcar como ATTENDED/ABSENT como ADMIN
    r = admin_session.put(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance", json={"user_id": gabriel_id, "status": "ATTENDED"})
    assert r.status_code == 200, f"Error admin marcando asistencia: {r.text}"
    assert r.json()["status"] == "ATTENDED"
    print("[OK] Administrador puede marcar asistencia de participante como ATTENDED.")
    
    # 6. Intentar cambiar asistencia de otro usuario como participante (Gabriel intenta cambiar la de Teresa)
    r = gabriel_session.put(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance", json={"user_id": teresa_id, "status": "CONFIRMED"})
    assert r.status_code == 403, f"Se esperaba 403, obtenido: {r.status_code}"
    print("[OK] Participante no puede modificar la asistencia de otro usuario (403).")
    
    # 7. Consultar asistencia total de un encuentro como participante
    r = gabriel_session.get(f"{BASE_URL}/encounters/{encounter_published['id']}/attendance")
    assert r.status_code == 403, f"Se esperaba 403 para participante listando asistencia completa, obtenido: {r.status_code}"
    print("[OK] Participante no puede ver el listado completo de asistencia (403).")

    # ==========================================
    # MÓDULO 4: REFLEXIONES
    # ==========================================
    print("\n--- PROBANDO MÓDULO 4: REFLEXIONES ---")
    
    # 1. Crear reflexión ANÓNIMA como participante (Gabriel)
    refl_anon_payload = {
        "content": "Me sentí muy en paz durante la misa. Dios es bueno.",
        "is_anonymous": True
    }
    r = gabriel_session.post(f"{BASE_URL}/encounters/{encounter_published['id']}/reflections", json=refl_anon_payload)
    assert r.status_code == 201, f"Error al crear reflexión anónima: {r.text}"
    refl_anon = r.json()
    assert refl_anon["is_anonymous"] is True
    # El endpoint de creación no debe exponer los datos del usuario si es anónimo
    assert refl_anon.get("user") is None, "El usuario debe ser nulo en la respuesta de creación anónima."
    assert refl_anon.get("user_id") is None, "El user_id debe ser nulo en la respuesta de creación anónima."
    print("[OK] Reflexión anónima creada exitosamente. Información del autor enmascarada.")
    
    # 2. Crear reflexión NO anónima como participante (Teresa)
    refl_pub_payload = {
        "content": "Excelente homilía sobre el agradecimiento.",
        "is_anonymous": False
    }
    r = teresa_session.post(f"{BASE_URL}/encounters/{encounter_published['id']}/reflections", json=refl_pub_payload)
    assert r.status_code == 201
    refl_pub = r.json()
    assert refl_pub["is_anonymous"] is False
    assert refl_pub["user_id"] == teresa_id, "Debe incluirse el id del autor si es pública."
    print("[OK] Reflexión pública creada exitosamente.")
    
    # 3. Listar reflexiones como participante (público)
    r = gabriel_session.get(f"{BASE_URL}/encounters/{encounter_published['id']}/reflections")
    assert r.status_code == 200, f"Error al listar reflexiones: {r.text}"
    public_list = r.json()
    assert len(public_list) == 2, f"Se esperaban 2 reflexiones, obtenidas: {len(public_list)}"
    
    # Validar anonimato estricto en la lista pública
    anon_item = next(x for x in public_list if x["id"] == refl_anon["id"])
    assert anon_item["user_id"] is None, "user_id de reflexión anónima debe ser nulo en endpoint público."
    assert anon_item["user"] is None, "datos de usuario de reflexión anónima deben ser nulos en endpoint público."
    
    pub_item = next(x for x in public_list if x["id"] == refl_pub["id"])
    assert pub_item["user_id"] == teresa_id, "user_id debe aparecer en reflexión pública."
    assert pub_item["user"] is not None, "Datos del usuario autor deben aparecer en reflexión pública."
    print("[OK] Anonimato respetado estrictamente en endpoints públicos.")
    
    # 4. Consultar reflexiones como ADMIN (moderación)
    r = admin_session.get(f"{BASE_URL}/admin/reflections")
    assert r.status_code == 200, f"Error al listar reflexiones como admin: {r.text}"
    admin_list = r.json()
    assert len(admin_list) >= 2
    # El admin sí debe ver al creador real de la reflexión anónima (Gabriel)
    anon_admin_item = next(x for x in admin_list if x["id"] == refl_anon["id"])
    assert anon_admin_item["user_id"] == gabriel_id, "El admin debe ver el user_id real del autor de la reflexión anónima."
    assert anon_admin_item["user"]["email"] == "gabriel@sumacsonqo.org", "El admin debe poder auditar el autor real."
    print("[OK] El administrador puede auditar el autor real de reflexiones anónimas.")
    
    # 5. Aprobar/Desaprobar como ADMIN
    r = admin_session.put(f"{BASE_URL}/admin/reflections/{refl_pub['id']}/approve", json={"is_approved": False})
    assert r.status_code == 200
    # Comprobar que ya no aparece en el listado público del participante
    r = gabriel_session.get(f"{BASE_URL}/encounters/{encounter_published['id']}/reflections")
    assert r.status_code == 200
    assert len(r.json()) == 1, "La reflexión desaprobada no debe listarse al público."
    print("[OK] Moderación (aprobación/desaprobación de reflexiones) por el ADMIN funcional.")
    
    # 6. Intentar moderar siendo PARTICIPANT (debe fallar)
    r = gabriel_session.put(f"{BASE_URL}/admin/reflections/{refl_anon['id']}/approve", json={"is_approved": False})
    assert r.status_code == 403
    print("[OK] Participante recibe 403 al intentar moderar reflexiones.")

    # ==========================================
    # MÓDULO 5: ENCUESTAS
    # ==========================================
    print("\n--- PROBANDO MÓDULO 5: ENCUESTAS ---")
    
    # 1. Crear encuesta como ADMIN
    survey_payload = {
        "question": "¿Qué día prefieres para el ensayo del coro?",
        "options": ["Lunes 6pm", "Miércoles 7pm", "Sábado 4pm"]
    }
    r = admin_session.post(f"{BASE_URL}/surveys", json=survey_payload)
    assert r.status_code == 201, f"Error al crear encuesta: {r.text}"
    survey = r.json()
    print("[OK] Encuesta creada exitosamente por el ADMIN.")
    
    # 2. Listar encuestas como participante
    r = gabriel_session.get(f"{BASE_URL}/surveys")
    assert r.status_code == 200
    assert len(r.json()) >= 1, "Debe listar la encuesta activa."
    print("[OK] Participante lista encuestas activas.")
    
    # 3. Intentar ver resultados de la encuesta ANTES de votar como PARTICIPANT (debe dar 403)
    r = gabriel_session.get(f"{BASE_URL}/surveys/{survey['id']}/results")
    assert r.status_code == 403, f"Se esperaba 403 por intentar ver resultados sin votar, obtenido: {r.status_code} - {r.text}"
    print("[OK] Participante no puede ver los resultados sin haber votado previamente (403).")
    
    # 4. Votar como participante (Gabriel -> Opción "Sábado 4pm")
    r = gabriel_session.post(f"{BASE_URL}/surveys/{survey['id']}/vote", json={"selected_option": "Sábado 4pm"})
    assert r.status_code == 201, f"Error al votar: {r.text}"
    print("[OK] Participante emite su voto exitosamente.")
    
    # 5. Intentar votar duplicado (debe fallar con 400)
    r = gabriel_session.post(f"{BASE_URL}/surveys/{survey['id']}/vote", json={"selected_option": "Lunes 6pm"})
    assert r.status_code == 400, f"Se esperaba 400 por voto duplicado, obtenido: {r.status_code} - {r.text}"
    print("[OK] Voto duplicado rechazado correctamente con 400.")
    
    # 6. Ver resultados de la encuesta DESPUÉS de votar como PARTICIPANT (Gabriel)
    r = gabriel_session.get(f"{BASE_URL}/surveys/{survey['id']}/results")
    assert r.status_code == 200, f"Error al consultar resultados tras votar: {r.text}"
    results = r.json()
    assert results["results"]["Sábado 4pm"] == 1, "El voto debió sumarse a la opción correcta."
    assert results["results"]["Lunes 6pm"] == 0, "Opciones no votadas deben seguir en 0."
    print("[OK] Participante puede ver los resultados tras haber votado.")
    
    # 7. Ver resultados de la encuesta como ADMIN en cualquier momento (incluso sin votar)
    r = admin_session.get(f"{BASE_URL}/surveys/{survey['id']}/results")
    assert r.status_code == 200, f"Admin debió ver resultados libremente, obtenido: {r.status_code} - {r.text}"
    print("[OK] El administrador puede ver los resultados en cualquier momento sin restricciones de votación.")
    
    # 8. Desactivar encuesta como ADMIN
    r = admin_session.put(f"{BASE_URL}/surveys/admin/{survey['id']}/status", json={"is_active": False})
    assert r.status_code == 200
    
    # Intentar votar en encuesta inactiva
    r = teresa_session.post(f"{BASE_URL}/surveys/{survey['id']}/vote", json={"selected_option": "Lunes 6pm"})
    assert r.status_code == 400, f"Se esperaba 400 por encuesta inactiva, obtenido: {r.status_code} - {r.text}"
    print("[OK] Voto en encuesta inactiva rechazado correctamente con 400.")

    # ==========================================
    # MÓDULO 6: COMUNIDAD
    # ==========================================
    print("\n--- PROBANDO MÓDULO 6: COMUNIDAD ---")
    
    # 1. Crear publicación como participante (Gabriel)
    post_payload = {"content": "¡Hola a todos! Qué bendición este espacio."}
    r = gabriel_session.post(f"{BASE_URL}/posts", json=post_payload)
    assert r.status_code == 201, f"Error al crear post: {r.text}"
    post = r.json()
    assert post["user_id"] == gabriel_id
    print("[OK] Publicación en el foro comunitario creada exitosamente.")
    
    # 2. Agregar un comentario a la publicación como otro participante (Teresa)
    comment_payload = {"content": "¡Amén! Totalmente de acuerdo."}
    r = teresa_session.post(f"{BASE_URL}/posts/{post['id']}/comments", json=comment_payload)
    assert r.status_code == 201, f"Error al crear comentario: {r.text}"
    comment = r.json()
    assert comment["user_id"] == teresa_id
    print("[OK] Comentario agregado exitosamente por otro participante.")
    
    # 3. Listar publicaciones y ver estructura anidada
    r = gabriel_session.get(f"{BASE_URL}/posts")
    assert r.status_code == 200
    posts = r.json()
    my_post = next(p for p in posts if p["id"] == post["id"])
    assert len(my_post["comments"]) == 1, "Debe listar el comentario dentro del post."
    assert my_post["comments"][0]["id"] == comment["id"]
    assert my_post["user"]["email"] == "gabriel@sumacsonqo.org", "Debe incluir detalles del autor."
    print("[OK] Listado de publicaciones contiene estructura anidada correcta.")
    
    # 4. Intentar eliminar publicación ajena (Teresa intenta eliminar post de Gabriel)
    r = teresa_session.delete(f"{BASE_URL}/posts/{post['id']}")
    assert r.status_code == 403, f"Se esperaba 403 para eliminación ajena de post, obtenido: {r.status_code}"
    print("[OK] Participante no puede eliminar publicaciones ajenas (403).")
    
    # 5. El admin agrega un segundo comentario para poder probar caso 403 limpio:
    #    Teresa vs. comentario de Admin en post de Gabriel
    #    (Teresa no es autora del comentario ni dueña del post)
    r = admin_session.post(f"{BASE_URL}/posts/{post['id']}/comments", json={"content": "Comentario del administrador."})
    assert r.status_code == 201
    admin_comment = r.json()
    r = teresa_session.delete(f"{BASE_URL}/posts/comments/{admin_comment['id']}")
    assert r.status_code == 403, f"Se esperaba 403 para tercero eliminando comentario ajeno, obtenido: {r.status_code}"
    print("[OK] Participante no puede eliminar comentario ajeno del que no es autor ni dueño del post (403).")
    
    # 6. El autor del POST (Gabriel) sí puede eliminar el comentario del ADMIN en su propio post
    r = gabriel_session.delete(f"{BASE_URL}/posts/comments/{admin_comment['id']}")
    assert r.status_code == 200, f"Error: Autor del post debió poder eliminar comentario ajeno en su post, obtenido: {r.status_code} - {r.text}"
    print("[OK] El autor de la publicación puede eliminar comentarios ajenos en su propia publicación.")
    
    # 6b. La autora del comentario (Teresa) puede eliminar su propio comentario
    r = teresa_session.delete(f"{BASE_URL}/posts/comments/{comment['id']}")
    assert r.status_code == 200, f"Error: Teresa debió poder eliminar su propio comentario, obtenido: {r.status_code} - {r.text}"
    print("[OK] El autor de un comentario puede eliminar su propio comentario.")
    
    # 7. Eliminar publicación siendo el autor (Gabriel elimina su propio post)
    r = gabriel_session.delete(f"{BASE_URL}/posts/{post['id']}")
    assert r.status_code == 200, f"Error al eliminar propio post: {r.text}"
    print("[OK] El autor de la publicación puede eliminarla exitosamente.")
    
    # 8. ADMIN puede eliminar publicación de cualquier usuario
    r = gabriel_session.post(f"{BASE_URL}/posts", json={"content": "Post que el admin eliminará."})
    assert r.status_code == 201
    admin_deletable_post = r.json()
    r = admin_session.delete(f"{BASE_URL}/posts/{admin_deletable_post['id']}")
    assert r.status_code == 200, f"Error: Admin debió poder eliminar post ajeno, obtenido: {r.status_code} - {r.text}"
    print("[OK] El administrador puede eliminar publicaciones de cualquier usuario.")
    
    print("\n*** TODOS LOS TESTS DE LA FASE 2 PASARON CON ÉXITO! ***")

if __name__ == "__main__":
    run_tests()
