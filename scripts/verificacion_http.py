"""Verificación HTTP end-to-end contra la aplicación en ejecución.

Uso: python3 scripts/verificacion_http.py [base_url]
Requiere que la aplicación esté corriendo y el seed aplicado.
"""

import json
import sys
import urllib.error
import urllib.request
from http.cookiejar import CookieJar

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3100"
RESULTADOS = []


class Cliente:
    def __init__(self):
        self.cookies = CookieJar()
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookies)
        )

    def pedir(self, metodo, ruta, cuerpo=None):
        datos = None if cuerpo is None else json.dumps(cuerpo).encode()
        headers = {"Content-Type": "application/json"} if datos else {}
        req = urllib.request.Request(BASE + ruta, data=datos, headers=headers, method=metodo)
        try:
            with self.opener.open(req, timeout=20) as resp:
                texto = resp.read().decode()
                try:
                    return resp.status, (json.loads(texto) if texto else None), texto
                except json.JSONDecodeError:
                    return resp.status, None, texto
        except urllib.error.HTTPError as e:
            texto = e.read().decode()
            try:
                return e.code, json.loads(texto), texto
            except json.JSONDecodeError:
                return e.code, None, texto


def comprobar(nombre, condicion, detalle=""):
    estado = "PASS" if condicion else "FAIL"
    RESULTADOS.append((estado, nombre, detalle))
    print(f"[{estado}] {nombre} {detalle}")


def main():
    anon = Cliente()
    status, _, _ = anon.pedir("GET", "/api/auth/me")
    comprobar("Ruta API protegida sin sesión devuelve 401", status == 401, f"(HTTP {status})")

    admin = Cliente()
    status, data, _ = admin.pedir("POST", "/api/auth/login", {"email": "admin@demo.edu", "password": "Admin123!"})
    comprobar("Inicio de sesión administrador", status == 200 and data["user"]["role"] == "ADMINISTRADOR", f"(HTTP {status})")

    status, data, html = admin.pedir("GET", "/dashboard")
    comprobar("Dashboard de administrador renderiza", status == 200 and "Hola," in html and "Ana" in html, f"(HTTP {status})")
    for ruta, texto in [("/categorias", "Categorías"), ("/usuarios", "Usuarios"), ("/reportes", "Reportes")]:
        status, _, html = admin.pedir("GET", ruta)
        comprobar(f"Página {ruta} accesible", status == 200 and texto in html, f"(HTTP {status})")

    status, resumen, _ = admin.pedir("GET", "/api/reportes/resumen")
    comprobar("Reporte con datos reales", status == 200 and resumen["totales"]["total"] >= 8, f"(total={resumen['totales']['total'] if resumen else 'n/a'})")

    estudiante = Cliente()
    status, data, _ = estudiante.pedir("POST", "/api/auth/login", {"email": "estudiante@demo.edu", "password": "Estudiante123!"})
    comprobar("Inicio de sesión estudiante", status == 200 and data["user"]["role"] == "ESTUDIANTE", f"(HTTP {status})")

    status, categorias, _ = estudiante.pedir("GET", "/api/categorias")
    categoria_id = categorias["items"][0]["id"]
    status, creada, _ = estudiante.pedir("POST", "/api/solicitudes", {
        "categoriaId": categoria_id,
        "descripcion": "Solicitud creada por verificación HTTP automatizada",
        "prioridad": "ALTA",
    })
    solicitud = creada["item"] if creada and "item" in creada else {}
    comprobar("Registro de solicitud por estudiante", status == 201 and solicitud.get("estado") == "REGISTRADA", f"(código={solicitud.get('codigo')})")
    sid = solicitud.get("id", "")

    status, _, _ = estudiante.pedir("GET", "/api/solicitudes/" + sid)
    comprobar("Estudiante consulta su propia solicitud", status == 200, f"(HTTP {status})")

    otro = Cliente()
    otro.pedir("POST", "/api/auth/login", {"email": "estudiante2@demo.edu", "password": "Estudiante123!"})
    status, _, _ = otro.pedir("GET", "/api/solicitudes/" + sid)
    comprobar("Estudiante NO consulta solicitud ajena", status == 404, f"(HTTP {status})")
    status, _, _ = otro.pedir("GET", "/solicitudes/" + sid)
    comprobar("Página de detalle ajena bloqueada", status == 404, f"(HTTP {status})")

    status, usuarios, _ = admin.pedir("GET", "/api/usuarios?pageSize=100")
    funcionario_id = next(u["id"] for u in usuarios["items"] if u["email"] == "funcionario@demo.edu")
    status, _, _ = admin.pedir("PATCH", f"/api/solicitudes/{sid}/asignacion", {"funcionarioId": funcionario_id, "motivo": "Prueba HTTP"})
    comprobar("Asignación de responsable por administrador", status == 200, f"(HTTP {status})")
    status, _, _ = admin.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "ASIGNADA", "observacion": "Asignación verificada"})
    comprobar("Transición a ASIGNADA", status == 200, f"(HTTP {status})")

    funcionario = Cliente()
    funcionario.pedir("POST", "/api/auth/login", {"email": "funcionario@demo.edu", "password": "Funcionario123!"})
    status, _, _ = funcionario.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "EN_PROCESO", "observacion": "Atención iniciada"})
    comprobar("Transición a EN_PROCESO por funcionario asignado", status == 200, f"(HTTP {status})")
    status, error, _ = funcionario.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "RESUELTA", "observacion": "Sin solución"})
    comprobar("RESUELTA sin solución es rechazada", status == 409 and error["error"]["code"] == "SOLUTION_REQUIRED", f"(HTTP {status})")
    status, _, _ = funcionario.pedir("POST", f"/api/solicitudes/{sid}/observaciones", {"contenido": "Solución aplicada durante la verificación", "tipo": "SOLUCION"})
    comprobar("Registro de solución", status == 201, f"(HTTP {status})")
    status, _, _ = funcionario.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "RESUELTA", "observacion": "Caso resuelto"})
    comprobar("Transición a RESUELTA con solución", status == 200, f"(HTTP {status})")
    status, _, _ = admin.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "CERRADA", "observacion": "Cierre del caso"})
    comprobar("Transición a CERRADA", status == 200, f"(HTTP {status})")
    status, error, _ = funcionario.pedir("POST", f"/api/solicitudes/{sid}/observaciones", {"contenido": "Intento de observar una solicitud cerrada"})
    comprobar("Solicitud CERRADA es inmodificable", status == 409 and error["error"]["code"] == "CLOSED_REQUEST", f"(HTTP {status})")
    status, _, _ = admin.pedir("POST", f"/api/solicitudes/{sid}/transiciones", {"estado": "REABIERTA", "observacion": "Reapertura autorizada"})
    comprobar("Reapertura por administrador", status == 200, f"(HTTP {status})")

    status, detalle, _ = estudiante.pedir("GET", "/api/solicitudes/" + sid)
    historial = detalle["item"]["historial"]
    comprobar("Historial persistente con usuario y motivo", status == 200 and len(historial) >= 5 and all(h["usuarioNombre"] and h["observacion"] for h in historial), f"(movimientos={len(historial)})")
    status, notis, _ = estudiante.pedir("GET", "/api/notificaciones?pageSize=100")
    comprobar("Notificaciones internas por evento", status == 200 and notis["total"] >= 4, f"(total={notis['total'] if notis else 0})")

    supervisor = Cliente()
    supervisor.pedir("POST", "/api/auth/login", {"email": "supervisor@demo.edu", "password": "Supervisor123!"})
    status, _, _ = supervisor.pedir("GET", "/api/reportes/resumen")
    comprobar("Supervisor consulta reportes", status == 200, f"(HTTP {status})")
    status, _, _ = supervisor.pedir("GET", "/api/usuarios")
    comprobar("Supervisor no gestiona usuarios", status == 403, f"(HTTP {status})")

    fallos = [n for s, n, _ in RESULTADOS if s == "FAIL"]
    print(f"\nTotal: {len(RESULTADOS)} comprobaciones, {len(RESULTADOS) - len(fallos)} correctas, {len(fallos)} fallidas")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
