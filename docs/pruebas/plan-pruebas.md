# Plan de pruebas y control de calidad

## Niveles

- **Unitarias / integración:** Vitest sobre `tests/backend/`, con base SQLite aislada (`prisma/test.db`) creada por `prisma db push` en `globalSetup`. Cada prueba reinicia la base con `resetDb()`.
- **End-to-end HTTP:** `scripts/verificacion_http.py` exercise la aplicación en ejecución con cookies reales para los cuatro roles. Cubre navegación server-rendered y las API.
- **Estáticas:** `npx tsc --noEmit`, `npm run lint`, `npm run build`.

## Casos de prueba

| ID | Caso | Resultado esperado | Tipo |
|---|---|---|---|
| CP-01 | Login con credenciales válidas de los 4 roles | 200 y rol correcto | E2E |
| CP-02 | Acceso a API sin sesión | 401 | E2E |
| CP-03 | Rutas protegidas por rol (`/usuarios`, `/reportes`) | 403 en API, redirección en página | Unitaria + E2E |
| CP-04 | Registro de solicitud con campos válidos | 201, estado REGISTRADA, código SOL-AÑO-NNNN | Unitaria + E2E |
| CP-05 | Descripción corta / categoría inexistente | 400 | Unitaria |
| CP-06 | Estudiante consulta solicitud ajena por ID manual y por listado | 404 / total 0 | Unitaria + E2E |
| CP-07 | Funcionario consulta solicitudes no asignadas | 404 | Unitaria |
| CP-08 | Asignación y reasignación con historial de asignaciones | 1 activa, N históricas | Unitaria + E2E |
| CP-09 | Transición inválida REGISTRADA→RESUELTA | 409 `INVALID_TRANSITION` | Unitaria |
| CP-10 | Resolución sin solución | 409 `SOLUTION_REQUIRED` | Unitaria + E2E |
| CP-11 | Resolución con solución (campo o transición) | 200 y `solucion` persistida | Unitaria + E2E |
| CP-12 | Solicitud CERRADA inmodificable | 409 `CLOSED_REQUEST` | Unitaria + E2E |
| CP-13 | Reapertura solo administrador | Admin 200; supervisor `ROLE_NOT_ALLOWED` | Unitaria + E2E |
| CP-14 | Historial con estado anterior/nuevo, fecha, usuario y motivo | Registros persistentes y consultables | Unitaria + E2E |
| CP-15 | Notificaciones en registro, asignación y cambio de estado | Notificaciones por evento, privadas por usuario | Unitaria + E2E |
| CP-16 | Filtros por estado, prioridad, categoría y texto | Resultados correctos | Unitaria |
| CP-17 | Reportes por estado, categoría, prioridad, funcionario y periodo | Conteos reales | Unitaria + E2E |
| CP-18 | Desactivar categoría con solicitudes abiertas | 409 `CATEGORIA_EN_USO` | Unitaria |
| CP-19 | No desactivar al último administrador | 409 `LAST_ADMIN` | Unitaria |
| CP-20 | Hash de contraseña y firma de sesión | Hash distinto del texto; token inválido rechazado | Unitaria |

## Ejecución

```bash
npm test                              # 31 pruebas Vitest
python3 scripts/verificacion_http.py  # 25 comprobaciones HTTP (app en :3100)
npm run lint
npx tsc --noEmit
npm run build
```

Resultados reales en `docs/pruebas/resultados-pruebas.md` y `evidencias/verificacion-http.txt`.
