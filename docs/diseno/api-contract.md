# Contrato de la API (fuente de verdad para frontend y backend)

Base: `/api`. Todas las respuestas son JSON. Errores: `{ "error": { "code": "...", "message": "..." } }`
con estados HTTP 400 (validación), 401 (no autenticado), 403 (sin permiso), 404 (no existe), 409 (conflicto de negocio).

La sesión se envía automáticamente en una cookie httpOnly firmada (`sg_session`).

## DTOs

```ts
type Rol = "ADMINISTRADOR" | "ESTUDIANTE" | "FUNCIONARIO" | "SUPERVISOR";
type Estado = "REGISTRADA" | "ASIGNADA" | "EN_PROCESO" | "RESUELTA" | "CERRADA" | "RECHAZADA" | "REABIERTA";
type Prioridad = "BAJA" | "MEDIA" | "ALTA" | "URGENTE";

interface PublicUser { id, nombre, apellido, email, activo, role: Rol, roleId, createdAt }
interface Categoria { id, nombre, descripcion: string|null, activa, createdAt }
interface AsignacionDTO { id, funcionarioId, funcionarioNombre, asignadoPorId, fechaAsignacion, activa, motivo }
interface HistorialDTO { id, estadoAnterior: string|null, estadoNuevo, fecha, usuarioId, usuarioNombre, observacion }
interface ObservacionDTO { id, contenido, tipo: "OBSERVACION"|"SOLUCION", fecha, usuarioId, usuarioNombre }
interface SolicitudDTO {
  id, codigo, fechaRegistro, descripcion, prioridad, estado, solucion: string|null,
  solicitanteId, solicitanteNombre, categoriaId, categoriaNombre,
  responsable: { id, nombre } | null,
  asignaciones: AsignacionDTO[], historial: HistorialDTO[], observaciones: ObservacionDTO[],
  createdAt, updatedAt
}
interface NotificacionDTO { id, titulo, mensaje, tipo, leida, fecha, solicitudId }
interface Page<T> { items: T[], total: number, page: number, pageSize: number }
```

## Autenticación y usuarios

| Método | Ruta | Cuerpo / query | Respuesta | Permiso |
|---|---|---|---|---|
| POST | `/api/auth/login` | `{email, password}` | `{user: PublicUser}` | público |
| POST | `/api/auth/logout` | — | `{ok:true}` | autenticado |
| POST | `/api/auth/registro` | `{nombre,apellido,email,password,confirmarPassword}` | `{user}` | público (solo crea ESTUDIANTE) |
| GET | `/api/auth/me` | — | `{user}` | autenticado |
| GET | `/api/usuarios` | `q, rol, activo, page, pageSize` | `Page<PublicUser>` | ADMINISTRADOR |
| POST | `/api/usuarios` | `{nombre,apellido,email,password,rol,activo?}` | `{user}` | ADMINISTRADOR |
| GET | `/api/usuarios/[id]` | — | `{user}` | ADMINISTRADOR |
| PATCH | `/api/usuarios/[id]` | `{nombre?,apellido?,email?,rol?,activo?,password?}` | `{user}` | ADMINISTRADOR |
| GET | `/api/roles` | — | `{items:[{id,name,description}]}` | ADMINISTRADOR |

## Categorías

| GET | `/api/categorias` | `incluirInactivas=true` | `{items: Categoria[]}` | autenticado |
| POST | `/api/categorias` | `{nombre,descripcion?,activa?}` | `{item: Categoria}` | ADMINISTRADOR |
| PATCH | `/api/categorias/[id]` | `{nombre?,descripcion?,activa?}` | `{item: Categoria}` | ADMINISTRADOR |

## Solicitudes

| GET | `/api/solicitudes` | `q, estado, categoriaId, prioridad, responsableId, desde, hasta, page, pageSize` | `Page<SolicitudDTO>` (sin arrays de detalle) | autenticado, ámbito por rol |
| POST | `/api/solicitudes` | `{categoriaId, descripcion, prioridad}` | `{item: SolicitudDTO}` | ESTUDIANTE (o cualquier autenticado con permiso `solicitud:crear`) |
| GET | `/api/solicitudes/[id]` | — | `{item: SolicitudDTO}` | ámbito por rol |
| PATCH | `/api/solicitudes/[id]/asignacion` | `{funcionarioId, motivo?}` | `{item}` | ADMINISTRADOR, SUPERVISOR |
| POST | `/api/solicitudes/[id]/observaciones` | `{contenido, tipo?}` | `{item}` | funcionario asignado / admin / supervisor (estudiante: solo en sus propias solicitudes, tipo OBSERVACION) |
| POST | `/api/solicitudes/[id]/transiciones` | `{estado, observacion, solucion?}` | `{item}` | según máquina de estados |

## Notificaciones

| GET | `/api/notificaciones` | `leida=true|false, page, pageSize` | `Page<NotificacionDTO>` | autenticado (propias) |
| PATCH | `/api/notificaciones/[id]` | `{leida:true}` | `{item}` | propietario |
| POST | `/api/notificaciones/leer-todas` | — | `{ok:true, count}` | autenticado |

## Reportes

| GET | `/api/reportes/resumen` | `desde, hasta, categoriaId, prioridad, responsableId` | bloque detallado abajo | SUPERVISOR, ADMINISTRADOR |

```ts
{
  totales: {total, registradas, asignadas, enProceso, resueltas, cerradas, rechazadas, reabiertas},
  porEstado: [{label, value}],
  porCategoria: [{label, value}],
  porPrioridad: [{label, value}],
  porFuncionario: [{label, value}],
  porPeriodo: [{label, value}],
  recientes: SolicitudDTO[]
}
```

## Reglas de dominio (implementadas en servidor)

1. `REGISTRADA → ASIGNADA` requiere asignación activa; solo ADMIN/SUPERVISOR asigna.
2. `ASIGNADA → EN_PROCESO`: funcionario asignado, admin o supervisor.
3. `EN_PROCESO → RESUELTA`: requiere `solucion` o existencia de observación tipo `SOLUCION`; la solución se guarda en la solicitud.
4. `RESUELTA → CERRADA`: admin, supervisor o funcionario asignado.
5. `EN_PROCESO/ASIGNADA → RECHAZADA`: solo admin/supervisor, requiere motivo.
6. `RECHAZADA|CERRADA → REABIERTA`: solo ADMINISTRADOR; luego `REABIERTA → ASIGNADA` requiere nueva asignación.
7. `CERRADA` es terminal: cualquier escritura (observación, solución, asignación, estado) se rechaza salvo reapertura por ADMIN.
8. Todo cambio de estado crea un `HistorialSolicitud` con fecha, usuario y observación obligatoria.
9. Notificaciones internas al registrar (admin+supervisor), asignar/reasignar (funcionario+solicitante), cambiar estado (solicitante) y resolver/cerrar (solicitante).
10. Estudiante: solo sus solicitudes (en listado, detalle y cualquier acción). Funcionario: solo asignadas. Supervisor: lectura global, asignación/reasignación y transiciones permitidas por la máquina de estados; no puede crear usuarios, categorías ni registrar soluciones.
