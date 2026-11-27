# Historias de usuario y casos de uso

## Historias de usuario

| ID | Historia | Criterios de aceptación |
|---|---|---|
| HU-01 | Como estudiante, quiero iniciar sesión para registrar mis solicitudes. | Credenciales válidas; sesión firmada; redirección al panel. |
| HU-02 | Como estudiante, quiero registrar una solicitud con categoría, descripción y prioridad para que sea atendida. | Estado inicial `REGISTRADA`; código y fecha visibles; notificación interna generada. |
| HU-03 | Como estudiante, quiero consultar únicamente mis solicitudes y su estado. | El listado y el detalle filtran por `solicitanteId`; un ID ajeno devuelve 404. |
| HU-04 | Como administrador, quiero crear y editar categorías para organizar los servicios. | CRUD con nombre único; desactivación bloqueada si hay solicitudes abiertas. |
| HU-05 | Como administrador, quiero gestionar usuarios y asignar roles. | Solo ADMIN; contraseñas hasheadas; no se puede desactivar al último administrador. |
| HU-06 | Como administrador o supervisor, quiero asignar y reasignar responsables. | Funcionario activo; asignación anterior se desactiva; se notifica a ambas partes. |
| HU-07 | Como funcionario, quiero ver mis solicitudes asignadas y registrar avances. | Solo asignaciones activas; observaciones tipo SOLUCION restringidas al responsable. |
| HU-08 | Como funcionario, quiero actualizar el estado respetando el ciclo de vida. | Transiciones válidas; motivo obligatorio; solución requerida para RESUELTA. |
| HU-09 | Como supervisor, quiero indicadores por estado, categoría, prioridad, funcionario y periodo. | Datos reales de BD; filtros funcionales; gráficos. |
| HU-10 | Como usuario, quiero recibir notificaciones internas de los eventos relevantes. | Eventos de registro, asignación, reasignación, estado, solución y cierre. |
| HU-11 | Como administrador, quiero reabrir una solicitud cerrada. | Solo ADMIN; la reapertura limpia la solución y deja rastro en el historial. |

## Casos de uso detallados

### CU-01 Registrar solicitud (RF04)

- **Actor principal:** Estudiante. **Actores secundarios:** Administrador, Supervisor (receptores de notificación).
- **Precondición:** Sesión activa y al menos una categoría activa.
- **Flujo básico:** 1) El estudiante abre `/solicitudes/nueva`; 2) selecciona categoría, prioridad y escribe una descripción de al menos 10 caracteres; 3) valida Zod en cliente; 4) envía `POST /api/solicitudes`; 5) el servidor revalida, verifica la categoría activa, genera `SOL-AÑO-NNNN`, guarda estado `REGISTRADA` y crea el historial inicial; 6) notifica a administradores, supervisor y al solicitante; 7) muestra código, fecha y estado.
- **Flujos alternativos:** categoría inactiva o inexistente → error 400; descripción corta → error 400; sin sesión → 401.
- **Postcondición:** Solicitud persistida con historial y notificaciones.

### CU-02 Asignar responsable (RF06/RF10)

- **Actor principal:** Administrador o Supervisor. **Secundario:** Funcionario.
- **Precondición:** Solicitud existente, no cerrada, con funcionario activo disponible.
- **Flujo básico:** 1) Desde el detalle, selecciona funcionario y motivo opcional; 2) `PATCH /api/solicitudes/{id}/asignacion`; 3) el servicio valida permiso, desactiva la asignación anterior, crea la nueva y notifica al funcionario y al solicitante; 4) la interfaz refresca el responsable actual.
- **Flujos alternativos:** reasignación conserva el historical de asignaciones antiguas; solicitud cerrada → 409; usuario que no es funcionario → 400.
- **Postcondición:** Exactamente una asignación activa; el estado permanece hasta la transición a `ASIGNADA`.

### CU-03 Resolver y cerrar solicitud (RF07/RF08/RF09)

- **Actor principal:** Funcionario responsable. **Secundarios:** Administrador, Supervisor, Solicitante.
- **Precondición:** Solicitud en `EN_PROCESO` con responsable asignado.
- **Flujo básico:** 1) El funcionario registra observaciones y una solución; 2) ejecuta la transición a `RESUELTA` con motivo; 3) el sistema valida la existencia de solución, actualiza el campo `solucion`, crea el historial y notifica al solicitante; 4) un administrador, supervisor o el responsable ejecuta la transición a `CERRADA`; 5) la solicitud queda terminal.
- **Flujos alternativos:** intentar `RESUELTA` sin solución → 409 `SOLUTION_REQUIRED`; modificar una solicitud cerrada → 409 `CLOSED_REQUEST`; admin puede reabrir a `REABIERTA`.
- **Postcondición:** Estado final persistido con historial completo y notificaciones.

## Modelos de análisis

- **Modelo de dominio:** 8 entidades documentadas en `docs/diagramas/clases.mmd` y `entidad-relacion.mmd`.
- **Modelo de procesos:** `docs/diagramas/actividades.mmd`.
- **Modelo de estados:** `docs/diagramas/estados.mmd`, implementado en `src/modules/solicitudes/estados.ts`.
- **Modelo de arquitectura:** `docs/diagramas/arquitectura.mmd`.
