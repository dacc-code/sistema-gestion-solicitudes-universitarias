# Proyecto Final — Ingeniería de Software

## Sistema de Gestión de Servicios y Solicitudes Universitarias

**Asignatura:** Ingeniería del Software · **Docente:** Kevin Villarreal Jiménez · **Fecha de entrega:** 28 de noviembre de 2026

### Datos del equipo (documento original, sección 12)

| Dato | Información |
|---|---|
| Nombre del proyecto | Sistema de Gestión de Servicios y Solicitudes Universitarias |
| Integrantes | Dickson Carrillo, Gabriela Calderon, Angel Garrido |
| Repositorio | https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias |
| Tecnologías seleccionadas | Next.js 15, React 19, TypeScript, Tailwind CSS, Prisma 6 + SQLite, Zod, bcryptjs, jose, Vitest, Recharts |

Este documento reúne **todos los entregables** solicitados en las secciones 8, 9, 10, 11 y 12 del documento original `Proyecto Final Ingenieria de Software.docx` (copia conservada en `docs/requisitos/`). Cada apartado se apoya en el sistema realmente implementado y en sus evidencias.

---

# Entrega 1. Inicio y planificación

## 1.1 Nombre, descripción del problema y justificación

**Nombre:** Sistema de Gestión de Servicios y Solicitudes Universitarias.

**Problema:** la institución recibe solicitudes por correo electrónico, mensajería instantánea y atención presencial. Esa dispersión dificulta el registro, la asignación de responsables, el seguimiento, el control de tiempos de respuesta y la elaboración de estadísticas; no existe una fuente única de verdad ni trazabilidad de los cambios.

**Justificación:** centralizar el ciclo de vida permite estandarizar el proceso, conservar el historial, restringir el acceso por rol y generar indicadores confiables. El proyecto aplica de forma coherente análisis, diseño orientado a objetos, gestión de proyectos, seguridad y pruebas, que es lo que evalúa el documento del docente.

## 1.2 Objetivos, alcance, límites y actores

**Objetivo general:** desarrollar una solución informática que permita registrar, asignar, atender y consultar solicitudes de servicios universitarios, aplicando técnicas de Ingeniería de Software.

**Objetivos específicos:**

1. Autenticar usuarios y controlar el acceso mediante cuatro roles.
2. Gestionar usuarios, roles y categorías de solicitudes.
3. Registrar solicitudes con categoría, descripción y prioridad, generando código y fecha.
4. Asignar y reasignar responsables conservando el historial de asignaciones.
5. Garantizar transiciones válidas mediante una máquina de estados centralizada.
6. Registrar observaciones, soluciones e historial de movimientos.
7. Emitir notificaciones internas ante eventos relevantes.
8. Producir reportes por estado, categoría, prioridad, funcionario y periodo.
9. Verificar la calidad con pruebas, linter, tipos y build de producción.

**Alcance:** aplicación web local con SQLite, autenticación, RBAC, siete módulos funcionales, reglas de negocio en servidor, notificaciones internas, reportes con gráficos, documentación UML y pruebas.

**Límites:** no se integra correo electrónico (opcional en el documento), ni SMS, ni pasarelas de pago; no se despliega una infraestructura externa de base de datos de pago; no se implementan SLAs ni soporte multicampus. SQLite cubre el alcance académico; se documenta la migración a PostgreSQL.

**Actores:**

| Actor | Responsabilidad |
|---|---|
| Administrador | Gestiona usuarios, roles, categorías y parámetros; asigna, reasigna, reabre y consulta reportes |
| Estudiante | Registra solicitudes y consulta exclusivamente sus propios casos |
| Funcionario | Atiende las solicitudes asignadas, registra observaciones y actualiza estados |
| Supervisor | Consulta indicadores, reportes y el estado general; puede asignar y aplicar transiciones permitidas |

## 1.3 Modelo de proceso seleccionado y justificación

**Scrum adaptado a entregas académicas**, con cinco sprints que corresponden a las cinco entregas exigidas. Cada sprint produce un incremento verificable: planificación, análisis, diseño, implementación con pruebas e informe final.

**Justificación:** el enunciado exige entregables por etapas, un equipo de tres integrantes y conservar evidencia del avance. Scrum adaptado permite planificar, ejecutar, revisar y ajustar en cada entrega sin infraestructura adicional.

## 1.4 Cronograma y distribución de responsabilidades

| Sprint / Entrega | Periodo | Entregable | Estado |
|---|---|---|---|
| 1. Inicio y planificación | ____________ | Problema, objetivos, alcance, actores, modelo, cronograma, riesgos | Documentado |
| 2. Análisis | ____________ | RF/RN, reglas, historias, casos de uso, ER, estados, flujo | Documentado |
| 3. Diseño | ____________ | Arquitectura, clases, BD, interfaces, patrones | Documentado |
| 4. Implementación y pruebas | ____________ | Aplicación funcional, seed, pruebas y evidencias | Ejecutado y verificado |
| 5. Informe y sustentación | 28 de noviembre de 2026 | Entregables completos, matriz de cumplimiento y manuales | Documentado |

| Integrante | Responsabilidades principales |
|---|---|
| Dickson Carrillo | Planificación, arquitectura, base de datos, autenticación, permisos, reglas de negocio y despliegue |
| Gabriela Calderon | Análisis de requisitos, historias y casos de uso, modelado UML y diseño de interfaces |
| Angel Garrido | Implementación de interfaz, pruebas, control de calidad, evidencias y documentación |

Los tres integrantes conocen el proyecto y participan en la sustentación, según la condición 9 del documento original.

## 1.5 Riesgos identificados y acciones de mitigación

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Cambio de alcance o requisitos | Media | Alto | Matriz de trazabilidad y registro de decisiones |
| Pérdida de datos por errores en BD | Baja | Alto | Migraciones versionadas, transacciones y seed reproducible |
| Fallos de seguridad por permisos incompletos | Media | Alto | RBAC centralizado, validación en servidor y pruebas de aislamiento |
| Complejidad de la máquina de estados | Media | Medio | Transiciones centralizadas y pruebas por regla |
| Dependencia de servicios externos | Baja | Medio | Stack local, notificaciones internas primero |
| Disponibilidad del equipo | Media | Medio | Responsabilidades por módulo y evidencia en Git |
| SQLite insuficiente en producción | Media | Medio | Migración a PostgreSQL cambiando proveedor y `DATABASE_URL` |

---

# Entrega 2. Análisis del sistema

## 2.1 Requisitos funcionales

| Código | Descripción (documento original) | Implementación |
|---|---|---|
| RF01 | Inicio de sesión y control de acceso según el rol | `src/lib/auth.ts`, `src/lib/rbac.ts`, `/api/auth` |
| RF02 | Gestión de usuarios y roles | `src/modules/usuarios`, `/usuarios` |
| RF03 | Gestión de categorías de solicitudes | `src/modules/categorias`, `/categorias` |
| RF04 | Registro de solicitud por estudiante | `crearSolicitud`, `/solicitudes/nueva` |
| RF05 | Consulta de solicitudes y estados por estudiante | `listarSolicitudes`, `obtenerSolicitud` con ámbito por rol |
| RF06 | Consulta de solicitudes asignadas por funcionario | Filtro por asignación activa |
| RF07 | Actualización de estado respetando reglas | `src/modules/solicitudes/estados.ts` |
| RF08 | Observaciones y solución aplicada | `agregarObservacion`, entidad `Observacion` |
| RF09 | Conservar y consultar historial de cambios | `HistorialSolicitud` y vista de detalle |
| RF10 | Notificaciones internas ante eventos | `src/modules/notificaciones` |
| RF11 | Reportes y estadísticas para el supervisor | `src/modules/reportes`, `/reportes` |

## 2.2 Requisitos no funcionales

| Requisito | Implementación |
|---|---|
| Seguridad | Contraseñas bcrypt, sesión HS256 en cookie httpOnly, RBAC en servidor |
| Usabilidad | Panel por rol, sidebar, filtros, formularios validados, estados visuales |
| Integridad | Claves foráneas, transacciones, máquina de estados y Zod |
| Disponibilidad | Aplicación local sin servicios de pago; `dev` y `start` |
| Mantenibilidad | Servicios por módulo, DTOs y componentes pequeños |
| Rendimiento | Índices, paginación y agregaciones `groupBy` |

## 2.3 Reglas de negocio y restricciones

| ID | Regla |
|---|---|
| RN01 | Una solicitud solo puede ser registrada por un usuario autenticado |
| RN02 | Toda solicitud debe tener una categoría válida y activa |
| RN03 | El estado inicial es `REGISTRADA` |
| RN04 | Solo administrador y supervisor pueden asignar o reasignar responsables |
| RN05 | Para `RESUELTA` debe existir solución u observación final |
| RN06 | Una solicitud `CERRADA` no puede modificarse salvo reapertura autorizada por administrador |
| RN07 | Cada cambio de estado guarda fecha, usuario y observación o motivo |
| RN08 | El estudiante solo consulta sus propias solicitudes |
| RN09 | El funcionario solo atiende solicitudes asignadas |
| RN10 | Los campos obligatorios se validan en cliente y servidor |

Restricciones adicionales: no se puede desactivar una categoría con solicitudes abiertas; no se puede desactivar ni degradar al último administrador activo; el supervisor no puede crear usuarios ni categorías ni registrar soluciones.

## 2.4 Historias de usuario

| ID | Historia | Criterio de aceptación |
|---|---|---|
| HU-01 | Iniciar sesión como estudiante | Sesión firmada y redirección al panel |
| HU-02 | Registrar solicitud con categoría, prioridad y descripción | Estado `REGISTRADA`, código y fecha generados |
| HU-03 | Consultar mis solicitudes | Listado y detalle filtrados por solicitante; ID ajeno da 404 |
| HU-04 | Crear y editar categorías | Nombre único; bloqueo si hay solicitudes abiertas |
| HU-05 | Gestionar usuarios y roles | Solo administrador; contraseñas hasheadas |
| HU-06 | Asignar y reasignar responsables | Funcionario activo; se conservan asignaciones antiguas |
| HU-07 | Atender solicitudes asignadas | Solo asignaciones activas; solución restringida al responsable |
| HU-08 | Actualizar estado | Transiciones válidas, motivo obligatorio y solución requerida |
| HU-09 | Consultar indicadores | Datos reales con filtros y gráficos |
| HU-10 | Recibir notificaciones internas | Eventos de registro, asignación, estado y solución |
| HU-11 | Reabrir una solicitud cerrada | Solo administrador; se limpia la solución y queda rastro |

## 2.5 Diagrama de casos de uso y tres casos detallados

```mermaid
graph LR
    Est[(Estudiante)]
    Fun[(Funcionario)]
    Sup[(Supervisor)]
    Adm[(Administrador)]

    UC01(Iniciar sesión)
    UC02(Registrar solicitud)
    UC03(Consultar mis solicitudes)
    UC04(Consultar asignadas)
    UC05(Asignar / reasignar responsable)
    UC06(Registrar observación o solución)
    UC07(Actualizar estado)
    UC08(Consultar historial)
    UC09(Recibir notificaciones internas)
    UC10(Consultar reportes e indicadores)
    UC11(Gestionar usuarios y roles)
    UC12(Gestionar categorías)
    UC13(Reabrir solicitud cerrada)

    Est --> UC01
    Est --> UC02
    Est --> UC03
    Est --> UC06
    Est --> UC08
    Est --> UC09
    Fun --> UC01
    Fun --> UC04
    Fun --> UC06
    Fun --> UC07
    Fun --> UC08
    Fun --> UC09
    Sup --> UC01
    Sup --> UC05
    Sup --> UC07
    Sup --> UC08
    Sup --> UC10
    Sup --> UC09
    Adm --> UC01
    Adm --> UC02
    Adm --> UC03
    Adm --> UC05
    Adm --> UC06
    Adm --> UC07
    Adm --> UC08
    Adm --> UC09
    Adm --> UC10
    Adm --> UC11
    Adm --> UC12
    Adm --> UC13

    UC05 --> UC09
    UC07 --> UC09
    UC02 --> UC09
```

**CU-01 Registrar solicitud.** Actor principal: estudiante. Precondición: sesión activa y categoría activa. Flujo: abrir `/solicitudes/nueva` → seleccionar categoría y prioridad → describir el caso (mínimo 10 caracteres) → enviar `POST /api/solicitudes` → el servidor revalida, genera `SOL-AÑO-NNNN`, guarda `REGISTRADA`, crea historial y notifica. Alternativas: categoría inválida o campos cortos → 400; sin sesión → 401. Postcondición: solicitud persistida con historial y notificaciones.

**CU-02 Asignar responsable.** Actor principal: administrador o supervisor. Flujo: desde el detalle, seleccionar funcionario y motivo → `PATCH /api/solicitudes/{id}/asignacion` → se desactiva la asignación anterior, se crea la nueva y se notifica al funcionario y al solicitante. Alternativas: reasignación conserva el historial; solicitud cerrada → 409; usuario no funcionario → 400. Postcondición: una asignación activa.

**CU-03 Resolver y cerrar.** Actor principal: funcionario responsable. Flujo: registrar observación y solución → transición a `RESUELTA` con motivo → se valida la solución, se guarda, se crea historial y se notifica → administrador, supervisor o responsable ejecuta transición a `CERRADA`. Alternativas: sin solución → 409 `SOLUTION_REQUIRED`; modificar cerrada → 409 `CLOSED_REQUEST`; administrador puede reabrir. Postcondición: estado final con historial completo.

## 2.6 Diagrama de proceso de una actividad principal

```mermaid
flowchart TD
    A[Estudiante autenticado] --> B[Selecciona categoría activa, prioridad y descripción]
    B --> C{Validación Zod en cliente y servidor}
    C -- No --> D[Error 400: campos obligatorios]
    C -- Sí --> E[Crear solicitud: código SOL-AÑO-NNNN, estado REGISTRADA]
    E --> F[Historial: REGISTRADA + usuario + fecha]
    F --> G[Notificación interna a administradores y supervisor]
    G --> H{Administrador o supervisor asigna responsable}
    H -- No --> I[Solicitud pendiente de asignación]
    H -- Sí --> J[Desactivar asignación anterior y crear nueva]
    J --> K[Notificación al funcionario y al solicitante]
    K --> L[Transición a ASIGNADA con motivo]
    L --> M[Funcionario asignado registra avance]
    M --> N[Transición a EN_PROCESO]
    N --> O[Registrar solución u observación final]
    O --> P[Transición a RESUELTA]
    P --> Q[Administrador, supervisor o responsable cierra]
    Q --> R[Transición a CERRADA: estado terminal]
    R --> S{Nueva evidencia?}
    S -- Sí, ADMIN --> T[Reapertura autorizada: REABIERTA]
    T --> H
    S -- No --> U[Fin del proceso]
```

## 2.7 Modelo entidad-relación de la base de datos

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "clasifica"
    USUARIOS ||--o{ SOLICITUDES : "solicita"
    USUARIOS ||--o{ ASIGNACIONES : "atiende"
    USUARIOS ||--o{ ASIGNACIONES : "asigna"
    USUARIOS ||--o{ HISTORIAL_SOLICITUDES : "registra"
    USUARIOS ||--o{ OBSERVACIONES : "escribe"
    USUARIOS ||--o{ NOTIFICACIONES : "recibe"
    CATEGORIAS ||--o{ SOLICITUDES : "clasifica"
    SOLICITUDES ||--o{ ASIGNACIONES : "tiene (1 activa)"
    SOLICITUDES ||--o{ HISTORIAL_SOLICITUDES : "conserva"
    SOLICITUDES ||--o{ OBSERVACIONES : "contiene"
    SOLICITUDES ||--o{ NOTIFICACIONES : "genera"

    ROLES {
        string id PK
        string name UK
        string description
        datetime createdAt
    }
    USUARIOS {
        string id PK
        string nombre
        string apellido
        string email UK
        string passwordHash
        boolean activo
        string roleId FK
    }
    CATEGORIAS {
        string id PK
        string nombre UK
        string descripcion
        boolean activa
    }
    SOLICITUDES {
        string id PK
        string codigo UK
        datetime fechaRegistro
        string descripcion
        string prioridad
        string estado
        string solucion
        string solicitanteId FK
        string categoriaId FK
    }
    ASIGNACIONES {
        string id PK
        string solicitudId FK
        string funcionarioId FK
        string asignadoPorId FK
        datetime fechaAsignacion
        boolean activa
        string motivo
    }
    HISTORIAL_SOLICITUDES {
        string id PK
        string solicitudId FK
        string estadoAnterior
        string estadoNuevo
        datetime fecha
        string usuarioId FK
        string observacion
    }
    OBSERVACIONES {
        string id PK
        string solicitudId FK
        string usuarioId FK
        string contenido
        string tipo
        datetime fecha
    }
    NOTIFICACIONES {
        string id PK
        string usuarioId FK
        string solicitudId FK
        string titulo
        string mensaje
        string tipo
        boolean leida
        datetime fecha
    }
```

## 2.8 Diagrama de estados del ciclo de vida

```mermaid
stateDiagram-v2
    [*] --> REGISTRADA : RF04 usuario autenticado + categoría válida
    REGISTRADA --> ASIGNADA : ADMIN/SUPERVISOR + responsable activo
    REGISTRADA --> RECHAZADA : ADMIN/SUPERVISOR + motivo
    ASIGNADA --> EN_PROCESO : responsable asignado / ADMIN / SUPERVISOR
    ASIGNADA --> RECHAZADA : ADMIN/SUPERVISOR + motivo
    EN_PROCESO --> RESUELTA : solución u observación final obligatoria
    EN_PROCESO --> RECHAZADA : ADMIN/SUPERVISOR + motivo
    RESUELTA --> CERRADA : ADMIN/SUPERVISOR/responsable
    CERRADA --> REABIERTA : solo ADMINISTRADOR
    RECHAZADA --> REABIERTA : solo ADMINISTRADOR
    REABIERTA --> ASIGNADA : ADMIN/SUPERVISOR + nuevo responsable

    note right of CERRADA
        Estado terminal: bloquea observaciones,
        asignaciones y cambios. Solo ADMIN puede reabrir.
    end note
    note right of RESUELTA
        Requiere solucion registrada
        (campo solucion u observacion tipo SOLUCION).
    end note
```

---

# Entrega 3. Diseño del sistema

## 3.1 Descripción y justificación de la arquitectura

Monolito modular con Next.js 15 App Router: presentación (React/Tailwind), HTTP (route handlers), dominio (servicios + máquina de estados + RBAC + Zod) y persistencia (Prisma/SQLite). Los Server Components consultan la base y validan permisos en servidor; las mutaciones pasan por las API. Se eligió este stack porque permite una sola aplicación local, sin servicios de pago, con tipado estricto compartido entre cliente y servidor.

```mermaid
flowchart TB
    NAV[Navegador: App Router + React 19 + Tailwind CSS]
    subgraph Next["Capa de presentación (Next.js, src/app)"]
        D[Dashboard por rol]
        L[Listados con filtros y paginación]
        F[Formularios de solicitudes y catálogos]
        R[Reportes con Recharts]
        N[Centro de notificaciones]
    end
    subgraph API["Capa HTTP (src/app/api)"]
        AUTH[/api/auth/]
        SOL[/api/solicitudes/]
        CAT[/api/categorias/]
        USR[/api/usuarios/]
        NOT[/api/notificaciones/]
        REP[/api/reportes/]
    end
    subgraph DOM["Capa de dominio (src/modules, src/lib)"]
        SVC[Servicios por módulo]
        MAQ[Máquina de estados]
        RBAC[Matriz de permisos]
        VAL[Esquemas Zod]
        SES[Sesión firmada HS256 + bcrypt]
    end
    DB[(SQLite / Prisma ORM)]

    NAV --> Next
    D --> SVC
    L --> SVC
    F --> API
    R --> SVC
    N --> API
    AUTH --> SES
    SOL --> VAL --> SVC
    CAT --> VAL --> SVC
    USR --> VAL --> SVC
    NOT --> SVC
    REP --> SVC
    SVC --> MAQ
    SVC --> RBAC
    SVC --> DB
    SES --> DB
```

## 3.2 Módulos y componentes principales

| Módulo | Servicio | Componentes de interfaz |
|---|---|---|
| Autenticación y usuarios | `auth.ts`, `usuarios/service.ts` | `/login`, `/registro`, `/perfil`, `AppShell`, `GestionUsuarios` |
| Categorías | `categorias/service.ts` | `/categorias`, `GestionCategorias` |
| Solicitudes | `solicitudes/service.ts` | `/solicitudes`, `/solicitudes/nueva`, `/solicitudes/[id]` |
| Asignación y atención | Servicio de solicitudes | Acciones en el detalle |
| Seguimiento e historial | `HistorialSolicitud` | Línea de tiempo en el detalle |
| Notificaciones | `notificaciones/service.ts` | `CentroNotificaciones`, badge del sidebar |
| Reportes | `reportes/service.ts` | `/reportes`, `GraficoBarras`, `GraficoPastel` |

## 3.3 Diagrama de clases

```mermaid
classDiagram
    class Usuario {
        +String id
        +String nombre
        +String apellido
        +String email
        +String passwordHash
        +Boolean activo
        +String roleId
        +hashPassword(password) String
        +verifyPassword(password, hash) Boolean
        +tienePermiso(permiso) Boolean
    }
    class Rol {
        +String id
        +String name
        +String description
        +usuarios() List~Usuario~
    }
    class Categoria {
        +String id
        +String nombre
        +String descripcion
        +Boolean activa
        +activar() void
        +desactivar() void
    }
    class Solicitud {
        +String id
        +String codigo
        +DateTime fechaRegistro
        +String descripcion
        +String prioridad
        +String estado
        +String solucion
        +String solicitanteId
        +String categoriaId
        +crear(actor, datos) Solicitud
        +asignar(actor, funcionarioId) void
        +cambiarEstado(actor, estado, motivo) void
        +agregarObservacion(actor, texto, tipo) void
        +historial() List~HistorialSolicitud~
        +responsableActual() Usuario
    }
    class Asignacion {
        +String id
        +String solicitudId
        +String funcionarioId
        +String asignadoPorId
        +DateTime fechaAsignacion
        +Boolean activa
        +String motivo
        +desactivar() void
    }
    class HistorialSolicitud {
        +String id
        +String solicitudId
        +String estadoAnterior
        +String estadoNuevo
        +DateTime fecha
        +String usuarioId
        +String observacion
        +registrar(actor, anterior, nuevo, motivo) HistorialSolicitud
    }
    class Observacion {
        +String id
        +String solicitudId
        +String usuarioId
        +String contenido
        +String tipo
        +DateTime fecha
        +esSolucion() Boolean
    }
    class Notificacion {
        +String id
        +String usuarioId
        +String solicitudId
        +String titulo
        +String mensaje
        +String tipo
        +Boolean leida
        +DateTime fecha
        +marcarLeida() void
    }
    class MaquinaEstados {
        +TRANSICIONES Map
        +validarTransicion(actor, solicitud, destino, motivo) Regla
        +validarEscritura(estado, accion) void
    }
    class ServicioSolicitudes {
        +crearSolicitud(actor, datos) SolicitudDTO
        +listarSolicitudes(actor, filtros) Page
        +obtenerSolicitud(actor, id) SolicitudDTO
        +asignarSolicitud(actor, id, datos) SolicitudDTO
        +cambiarEstado(actor, id, datos) SolicitudDTO
        +agregarObservacion(actor, id, datos) SolicitudDTO
    }

    Rol "1" -- "0..*" Usuario : clasifica
    Usuario "1" -- "0..*" Solicitud : solicita (Solicitante)
    Usuario "1" -- "0..*" Asignacion : atiende (Funcionario)
    Usuario "1" -- "0..*" Asignacion : asigna (AsignadoPor)
    Usuario "1" -- "0..*" HistorialSolicitud : registra
    Usuario "1" -- "0..*" Observacion : escribe
    Usuario "1" -- "0..*" Notificacion : recibe
    Categoria "1" -- "0..*" Solicitud : clasifica
    Solicitud "1" -- "0..*" Asignacion : posee (1 activa máximo)
    Solicitud "1" -- "0..*" HistorialSolicitud : conserva
    Solicitud "1" -- "0..*" Observacion : contiene
    Solicitud "1" -- "0..*" Notificacion : genera
    ServicioSolicitudes ..> MaquinaEstados : valida
    ServicioSolicitudes ..> Solicitud : opera
    ServicioSolicitudes ..> Notificacion : crea
```

## 3.4 Responsabilidades y colaboraciones entre clases

| Clase | Responsabilidad | Colabora con |
|---|---|---|
| Usuario | Identidad, credenciales y rol | Rol, Solicitud, Asignación, Notificación |
| Rol | Clasificación de permisos | Usuario, matriz RBAC |
| Categoría | Tipología de servicios | Solicitud |
| Solicitud | Datos del caso, estado y solución | Categoría, Usuario, Asignación, Historial, Observación |
| Asignación | Responsable vigente e histórico | Solicitud, Usuario, Notificación |
| HistorialSolicitud | Trazabilidad de cambios | Solicitud, Usuario, máquina de estados |
| Observación | Comentarios y solución final | Solicitud, Usuario |
| Notificación | Avisos internos por evento | Usuario, Solicitud |

## 3.5 Diseño de la base de datos relacional

Ocho tablas: `roles`, `usuarios`, `categorias`, `solicitudes`, `asignaciones`, `historial_solicitudes`, `observaciones` y `notificaciones`, con claves primarias, foráneas, restricciones e índices sobre los campos de filtrado. La información histórica se conserva desactivando asignaciones (no borrándolas) y creando registros inmutables de historial y observaciones. SQLite no admite enums en Prisma, por lo que los valores controlados se validan con Zod y se almacenan como texto. Esquema: `prisma/schema.prisma`; migración: `prisma/migrations/`.

## 3.6 Prototipos de las interfaces principales

1. Panel por rol con métricas, barras por categoría y últimas solicitudes.
2. Listado con búsqueda, filtros, paginación y badges de estado/prioridad.
3. Detalle con descripción, responsable, observaciones, historial y acciones.
4. Formulario de registro con validación y confirmación de código/fecha.
5. Reportes con filtros, ocho indicadores, gráficos de barras/pastel y recientes.
6. Centro de notificaciones con filtro de leídas y acciones.

Todas están implementadas y conectadas a la base de datos; no son bocetos decorativos.

## 3.7 Patrones de diseño

**Service/Repository:** `src/modules/*/service.ts` concentra acceso a Prisma y reglas de negocio; los componentes no contienen consultas directas. Aporta separación de responsabilidades y testeabilidad (el actor se inyecta como parámetro).

**Strategy:** la máquina de estados define una estrategia por estado con roles y requisitos (`requiereAsignacion`, `requiereSolucion`, `soloResponsable`), de modo que `validarTransicion` selecciona la regla sin condicionales dispersos.

Complementariamente, el mapper `toSolicitudDTO` desacopla la estructura Prisma de la respuesta HTTP.

---

# Entrega 4. Implementación y pruebas

## 4.1 Aplicación funcional con módulos obligatorios y reglas de negocio

Los siete módulos están implementados y operativos. Las reglas RN01–RN10 se ejecutan en servicios de servidor, no solo en la interfaz. El ciclo de vida incluye los estados `REGISTRADA`, `ASIGNADA`, `EN_PROCESO`, `RESUELTA`, `CERRADA`, `RECHAZADA` y `REABIERTA`, con transiciones centralizadas.

## 4.2 Autenticación y control de acceso según perfiles

Contraseñas hasheadas con bcrypt (10 rondas); sesión JWT HS256 firmada en cookie httpOnly/sameSite con expiración de siete días; verificación del usuario activo en base de datos en cada petición; matriz de permisos en `src/lib/rbac.ts`; rutas protegidas en layout y API; aislamiento por `solicitanteId` o asignación activa. Ninguna credencial está codificada: `.env.example` es la plantilla.

| Rol | Accesos |
|---|---|
| Administrador | Todo, incluida reapertura y gestión de usuarios/categorías |
| Estudiante | Crear solicitudes, ver solo las propias, observar en ellas |
| Funcionario | Ver asignadas, observar, registrar soluciones y transicionar |
| Supervisor | Consulta global, reportes, asignación y transiciones permitidas |

## 4.3 Evidencias de las funcionalidades principales

| Evidencia | Contenido | Resultado real |
|---|---|---|
| `evidencias/pruebas-vitest.txt` | Pruebas unitarias y de integración | 31/31 correctas |
| `evidencias/verificacion-http.txt` | 25 comprobaciones HTTP sobre app en ejecución | 25/25 correctas |
| `evidencias/lint.txt` | ESLint | Sin advertencias ni errores |
| `evidencias/typecheck.txt` | TypeScript | Sin errores |
| `evidencias/build.txt` | Build de producción | Correcto |

La verificación HTTP cubre login de los cuatro roles, 401 sin sesión, 404 al consultar una solicitud ajena manipulando la URL, asignación y reasignación, rechazo de `RESUELTA` sin solución (409), inmutabilidad de `CERRADA` (409), reapertura por administrador, historial con seis movimientos y notificaciones generadas.

---

# Entrega 5. Informe final y sustentación

## 5.1 Descripción de la solución y comparación con el alcance inicial

| Alcance inicial del documento | Resultado obtenido |
|---|---|
| Equipo de tres integrantes | Dickson Carrillo, Gabriela Calderon, Angel Garrido |
| Cuatro roles | Implementados y verificados |
| RF01–RF11 | Implementados y trazados |
| Al menos seis clases principales | Ocho entidades |
| Al menos cinco módulos | Siete módulos |
| Base de datos relacional | SQLite con Prisma, FK e índices |
| Autenticación y control por roles | Sesión firmada + RBAC |
| Ciclo de vida | Siete estados con transiciones validadas |
| Correo opcional | No implementado; notificaciones internas sí |
| Repositorio | Git inicializado localmente, sin publicar |

No hubo cambios de alcance que justificar: el correo era opcional en el documento original.

## 5.2 Arquitectura definitiva y tecnologías, con justificación

La arquitectura definitiva es la descrita en la Entrega 3. Tecnologías: Next.js 15 y React 19 (presentación y servidor en un solo proyecto), TypeScript (tipado estricto), Tailwind CSS (diseño responsive), Prisma 6 + SQLite (persistencia relacional local), Zod (validación), bcryptjs y jose (seguridad), Vitest (pruebas) y Recharts (gráficos con datos reales). Se priorizó una solución local, mantenible y sin dependencias de pago.

## 5.3 Resultados y evidencias de pruebas

31 pruebas automatizadas y 25 comprobaciones HTTP, todas correctas; linter, verificación de tipos y build sin errores. No se ejecutaron pruebas de navegador Playwright; se sustituyeron por peticiones HTTP reales a páginas y API, y así se documenta en `docs/pruebas/resultados-pruebas.md`.

## 5.4 Repositorio y manual breve de instalación o uso

**Repositorio:** https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias (público, rama `main`).

**Commit de entrega:** `2ec8885a1c78e2e11896f69569df1284c42000a4` — mensaje: `feat: sistema de gestion de solicitudes universitarias`.

**Instalación:**

```bash
cd ~/Documentos/Sistema-Gestion-Solicitudes-Universitarias
cp .env.example .env
# generar AUTH_SECRET: openssl rand -base64 32
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

**Uso:** ingresar en `/login` con una cuenta de demostración; el estudiante registra solicitudes en `/solicitudes/nueva` y sigue su código y estado en `/solicitudes`; el administrador gestiona usuarios y categorías y asigna responsables desde el detalle; el funcionario atiende sus solicitudes asignadas y registra soluciones; el supervisor consulta `/reportes`; todos pueden revisar `/notificaciones`.

| Rol | Correo | Contraseña (solo desarrollo) |
|---|---|---|
| Administrador | admin@demo.edu | Admin123! |
| Estudiante | estudiante@demo.edu | Estudiante123! |
| Funcionario | funcionario@demo.edu | Funcionario123! |
| Supervisor | supervisor@demo.edu | Supervisor123! |

**Despliegue:** https://sistema-gestion-solicitudes-univers.vercel.app (Vercel CLI, `vercel --prod --yes`), con base SQLite efímera en `/tmp` y protección de despliegue activa.

---

# Condiciones técnicas mínimas y criterios de evaluación

| Condición técnica mínima del documento | Cumplimiento |
|---|---|
| Equipos de tres integrantes | Dickson Carrillo, Gabriela Calderon, Angel Garrido |
| Al menos cuatro roles | Administrador, Estudiante, Funcionario y Supervisor |
| Al menos seis clases principales | Ocho entidades modeladas |
| Al menos cinco módulos implementados | Siete módulos |
| Base de datos relacional | SQLite + Prisma |
| Autenticación y control de acceso por roles | Sesión firmada + matriz RBAC |
| Ciclo de vida de solicitudes | Implementado y validado |
| Repositorio de control de versiones | Git local inicializado |
| Participación de los integrantes en la sustentación | Responsabilidades asignadas a los tres |

| Criterio de evaluación | Porcentaje | Evidencia |
|---|---|---|
| Problema, objetivos y planificación | 10 % | Entrega 1 y plan de proyecto |
| Análisis y especificación de requisitos | 15 % | Entrega 2 y matriz de trazabilidad |
| Modelado UML y modelos de análisis | 15 % | Diagramas Mermaid y casos detallados |
| Diseño de arquitectura y diseño OO | 15 % | Entrega 3 y patrones de diseño |
| Implementación y funcionamiento | 25 % | Código, seed, API y verificación HTTP |
| Pruebas y control de calidad | 10 % | 31 pruebas + 25 comprobaciones HTTP |
| Métricas, documentación y sustentación | 10 % | Este documento, informe final y matriz |
| **TOTAL** | **100 %** | |

**Nota de honestidad académica:** los nombres de los integrantes fueron proporcionados por el equipo; no se han inventado enlaces de repositorio ni resultados de pruebas. Las credenciales mostradas son exclusivas de desarrollo.
