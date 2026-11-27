# Diseño del sistema

## Arquitectura seleccionada

Aplicación web monolítica modular con **Next.js 15 (App Router)**, TypeScript estricto y Tailwind CSS. La capa de presentación usa componentes React y Server Components; la capa HTTP expone route handlers en `src/app/api`; la capa de dominio concentra reglas en `src/modules/*/service.ts`; la persistencia usa Prisma sobre PostgreSQL en Supabase. Diagrama editable: `docs/diagramas/arquitectura.mmd`.

### Justificación de tecnologías

| Tecnología | Razón |
|---|---|
| Next.js 15 + React 19 | Server Components permiten consultar la BD y validar permisos en servidor sin duplicar lógica en el cliente; App Router organiza rutas por módulo. |
| TypeScript | Tipado estricto para DTOs, roles y estados; reduce inconsistencias entre API e interfaz. |
| Tailwind CSS + componentes locales estilo shadcn/ui | Diseño coherente, responsive y accesible sin dependencias de pago; componentes pequeños y reutilizables. |
| Prisma + SQLite | Base de datos relacional local, migraciones versionadas, claves foráneas, índices y transacciones sin servicios externos. |
| Zod | Una misma definición de validación reutilizable en servidor y cliente (el cliente usa validación HTML y el servidor revalida). |
| bcrypt + jose | Hash de contraseñas y sesión JWT firmada (HS256) con cookie httpOnly; sin servicios de autenticación externos. |
| Vitest + Recharts | Pruebas automatizadas del dominio y gráficos alimentados por datos reales. |

> Decisión documentada: se eligió una sesión propia firmada en lugar de un proveedor externo para evitar dependencias de pago y mantener el control total del ciclo de sesión, con verificación del usuario activo en base de datos en cada petición.

## Módulos y componentes

| Módulo | Servicio | Interfaz |
|---|---|---|
| Autenticación | `src/lib/auth.ts`, `src/lib/rbac.ts` | `/login`, `/registro`, `/perfil`, `AppShell` |
| Usuarios y roles | `src/modules/usuarios/service.ts` | `/usuarios`, `GestionUsuarios` |
| Categorías | `src/modules/categorias/service.ts` | `/categorias`, `GestionCategorias` |
| Solicitudes | `src/modules/solicitudes/service.ts` | `/solicitudes`, `/solicitudes/nueva`, `/solicitudes/[id]` |
| Historial y observaciones | `src/modules/solicitudes/service.ts` | Detalle de solicitud (línea de tiempo) |
| Notificaciones | `src/modules/notificaciones/service.ts` | `/notificaciones`, `CentroNotificaciones`, badge en sidebar |
| Reportes | `src/modules/reportes/service.ts` | `/reportes`, `GraficoBarras`, `GraficoPastel` |

## Diseño de base de datos

8 tablas: `roles`, `usuarios`, `categorias`, `solicitudes`, `asignaciones`, `historial_solicitudes`, `observaciones`, `notificaciones`. Todas con clave primaria; las relaciones usan claves foráneas y se crean índices sobre los campos de filtrado más frecuentes. Los valores controlados se validan con Zod y se almacenan como texto por compatibilidad con el esquema existente. El esquema completo está en `prisma/schema.prisma` y el diagrama ER en `docs/diagramas/entidad-relacion.mmd`.

La información histórica se conserva porque:
- las asignaciones antiguas se desactivan (`activa=false`) en lugar de borrarse;
- cada cambio de estado crea un `HistorialSolicitud` inmutable con usuario, fecha y motivo;
- las observaciones y soluciones se almacenan como registros separados con autor y fecha.

## Responsabilidades y colaboraciones entre clases

| Clase / módulo | Responsabilidad | Colabora con |
|---|---|---|
| `Usuario` | Identidad, credenciales, pertenencia a rol | `Rol`, `Solicitud`, `Asignacion`, `Notificacion` |
| `Rol` | Clasificación de permisos | `Usuario`, `rbac.ts` |
| `Categoria` | Tipología de servicios; activa/inactiva | `Solicitud` |
| `Solicitud` | Datos del caso, estado actual y solución | `Categoria`, `Usuario`, `Asignacion`, `Historial`, `Observacion` |
| `Asignacion` | Responsable histórico y vigente | `Solicitud`, `Usuario`, `Notificacion` |
| `HistorialSolicitud` | Trazabilidad de cambios de estado | `Solicitud`, `Usuario`, `MaquinaEstados` |
| `Observacion` | Comentarios y solución final | `Solicitud`, `Usuario` |
| `Notificacion` | Avisos internos por evento | `Usuario`, `Solicitud`, servicios |
| `MaquinaEstados` | Validación centralizada de transiciones | `ServicioSolicitudes` |
| `ServicioSolicitudes` | Orquesta reglas, transacciones y notificaciones | Todas las anteriores |

## Prototipos de interfaces principales

Los prototipos son las pantallas implementadas; no son bocetos decorativos:

1. **Panel por rol** (`/dashboard`): métricas, barras de categorías y tabla de últimas solicitudes.
2. **Listado** (`/solicitudes`): filtros de texto, estado, categoría, prioridad, responsable y rango de fechas; paginación; badges de estado y prioridad.
3. **Detalle** (`/solicitudes/[id]`): descripción, responsable, observaciones, historial, asignaciones y acciones según permisos.
4. **Registro** (`/solicitudes/nueva`): formulario con validación y confirmación de código/fecha.
5. **Reportes** (`/reportes`): filtros, 8 tarjetas de indicadores, gráficos de barras/pastel y tabla de recientes.
6. **Notificaciones** (`/notificaciones`): bandeja con filtro leídas/no leídas y acciones.

Diseño responsive: sidebar colapsable en móvil, tablas con scroll horizontal, rejillas adaptadas con Tailwind, estados de carga/error/vacío y contraste de badges.

## Patrones de diseño

1. **Service / Repository (capa de servicios):** `src/modules/*/service.ts` concentra el acceso a Prisma y las reglas de negocio; los componentes y route handlers no contienen consultas directas. Aporta separación de responsabilidades, testeabilidad (el actor se inyecta como parámetro) y un único punto de validación.
2. **Strategy (máquina de estados):** `TRANSICIONES` define una estrategia por estado con roles y requisitos (`requiereAsignacion`, `requiereSolucion`, `soloResponsable`). `validarTransicion` selecciona la regla adecuada sin condicionales dispersos, permitiendo ampliar estados sin modificar los servicios.
3. Complementariamente se usa **DTO / Mapper** (`toSolicitudDTO`) para desacoplar la estructura Prisma de la respuesta HTTP.
