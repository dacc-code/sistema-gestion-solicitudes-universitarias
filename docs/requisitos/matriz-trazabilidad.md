# Matriz de trazabilidad de requisitos

El documento original (`Proyecto Final Ingenieria de Software.docx`, copiado en `docs/requisitos/`) define RF01–RF11, siete reglas de negocio, los criterios técnicos y los porcentajes de evaluación.Esta matriz conecta cada requisito con su implementación y su verificación real.

| Requisito | Fuente | Implementación | Verificación |
|---|---|---|---|
| RF01 Inicio de sesión y control por rol | Docente §7.1 | `src/lib/auth.ts`, `src/app/api/auth/login/route.ts`, `src/app/(dashboard)/layout.tsx`, `src/lib/rbac.ts` | `tests/backend/auth-usuarios-reportes.test.ts`; `scripts/verificacion_http.py` (401 sin sesión, login 4 roles) |
| RF02 Gestión de usuarios y roles | Docente §7.1 | `src/modules/usuarios/service.ts`, `src/app/(dashboard)/usuarios/page.tsx`, `src/components/usuarios/gestion-usuarios.tsx` | Pruebas RBAC y último administrador; verificación HTTP `/api/usuarios` 403 para supervisor |
| RF03 Gestión de categorías | Docente §7.1 | `src/modules/categorias/service.ts`, `src/app/(dashboard)/categorias/page.tsx`, `src/components/categorias/gestion-categorias.tsx` | Pruebas de crear/editar/desactivar y bloqueo con solicitudes abiertas |
| RF04 Registro de solicitud | Docente §7.1 | `src/modules/solicitudes/service.ts#crearSolicitud`, `src/components/solicitudes/formulario-solicitud.tsx` | Prueba estado inicial y código; verificación HTTP creó `SOL-2026-0010` |
| RF05 Consulta de solicitudes propias | Docente §7.1 | `listarSolicitudes`/`obtenerSolicitud` con `wherePorRol` y `assertAcceso` | Prueba de aislamiento; HTTP 404 a estudiante ajeno y en detalle web |
| RF06 Consulta de solicitudes asignadas | Docente §7.1 | `wherePorRol` para FUNCIONARIO | Prueba "funcionario solo consulta asignadas" |
| RF07 Actualización de estados con reglas | Docente §6 y §7.1 | `src/modules/solicitudes/estados.ts`, `cambiarEstado` | Pruebas de transición inválida, ASIGNADA, RESUELTA, CERRADA, REABIERTA; HTTP |
| RF08 Observaciones y solución | Docente §7.1 | `agregarObservacion`, modelo `Observacion` | Pruebas de autor/fecha y solución obligatoria; HTTP 201 |
| RF09 Historial persistente | Docente §7.1 | `HistorialSolicitud` creado en registro y en cada cambio | Prueba con 3 y 6 movimientos; HTTP verificó 6 |
| RF10 Notificaciones internas | Docente §7.1 | `src/modules/notificaciones/service.ts`, eventos en servicios | Pruebas de registro/asignación/estado y privacidad; HTTP verificó 20 notificaciones |
| RF11 Reportes y estadísticas | Docente §7.1 | `src/modules/reportes/service.ts`, `src/app/(dashboard)/reportes/page.tsx`, Recharts | Prueba de totales/categorías/prioridades/periodo; HTTP con datos reales |

## Requisitos no funcionales

| Requisito | Implementación | Evidencia |
|---|---|---|
| Seguridad: contraseñas y permisos | bcrypt (10 rounds), sesión JWT HS256 firmada, cookie httpOnly/sameSite, RBAC en servidor | Prueba de hash y token; HTTP 401/403 |
| Usabilidad | Dashboards por rol, sidebar, formularios con validación, estados visuales | Verificación HTTP de páginas y app responsive (Tailwind) |
| Integridad | Claves foráneas, transacciones Prisma, máquina de estados centralizada | Pruebas de reglas de negocio y transacciones |
| Disponibilidad | Aplicación local sin servicios de pago; `npm run dev` / `npm start` | Build de producción y servidor HTTP verificado |
| Mantenibilidad | Módulos por dominio, servicios, esquemas Zod y componentes pequeños | Estructura `src/modules`, `src/components`, `src/lib` |
| Rendimiento | Índices en tablas, paginación y agregaciones `groupBy` | `prisma/schema.prisma`, pruebas de reportes |

## Reglas de negocio del docente

| Regla | Implementación | Prueba |
|---|---|---|
| Solicitud solo por usuario autenticado | `requireUser` en API; `actor` obligatorio en servicios | HTTP 401 sin sesión |
| Categoría válida | `crearSolicitud` valida categoria activa | Prueba categoría inexistente |
| Estado inicial `REGISTRADA` | `crearSolicitud` + historial inicial | Prueba RF04 |
| Asignación solo autorizado | `puede(actor,"solicitud:asignar")` | Pruebas RN04 / RN04b |
| `RESUELTA` requiere solución | `validarTransicion` (`SOLUTION_REQUIRED`) | Prueba RN05 y HTTP 409 |
| `CERRADA` inmodificable salvo reapertura | `validarEscritura` + transición `CERRADA→REABIERTA` solo ADMIN | Pruebas RN06/RN06b y HTTP |
| Historial con fecha, usuario y motivo | `HistorialSolicitud` en cada transición | Prueba RF09 |
| Estudiante solo sus solicitudes | `wherePorRol` + `assertAcceso` | Prueba RN08 y HTTP 404 |
| Funcionario solo asignadas | `wherePorRol` con asignación activa | Prueba RN09 |
| Validación de obligatorios | Zod en cliente y servidor | Pruebas de descripción corta y campos inválidos |

## Condiciones técnicas mínimas del docente

| Condición | Estado | Evidencia |
|---|---|---|
| Equipo de tres integrantes | Espacios editables sin nombres inventados | `docs/planificacion/plan-proyecto.md` |
| Cuatro roles | Implementados y probados | `src/lib/rbac.ts`, seed |
| Seis clases principales | 8 entidades + servicios | `docs/diagramas/clases.mmd` |
| Cinco módulos implementados | 7 módulos | `src/modules/` |
| Base de datos relacional | SQLite + Prisma, FK e índices | `prisma/schema.prisma` |
| Autenticación por roles | Sesión firmada + RBAC | `src/lib/auth.ts`, `src/lib/rbac.ts` |
| Ciclo de vida | 7 estados, transiciones validadas | `docs/diagramas/estados.mmd` |
| Repositorio | Git inicializado (sin publicar) | `git status` en la carpeta del proyecto |
| Criterios de evaluación | Documentados y verificados | `docs/MATRIZ_CUMPLIMIENTO.md` |
