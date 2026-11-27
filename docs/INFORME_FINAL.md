# Informe Final — Sistema de Gestión de Servicios y Solicitudes Universitarias

**Asignatura:** Ingeniería del Software · **Docente:** Kevin Villarreal Jiménez · **Fecha de entrega:** 28 de noviembre de 2026

**Integrantes:** Dickson Carrillo · Gabriela Calderon · Angel Garrido  
**Repositorio:** https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias

---

## Entrega 1. Inicio y planificación

### Problema

La institución recibe solicitudes de estudiantes y funcionarios por correo electrónico, mensajería instantánea y atención presencial. La dispersión de canales dificulta el registro, la asignación de responsables, el seguimiento, el control de tiempos de respuesta y la elaboración de estadísticas. No existe una fuente única de verdad ni trazabilidad de los cambios de estado.

### Justificación

Un sistema centralizado permite estandarizar el ciclo de vida de cada solicitud, conservar el historial de movimientos, restringir el acceso según el rol y generar indicadores confiables. El valor académico está en aplicar de forma coherente análisis, diseño orientado a objetos, gestión de proyectos y control de calidad, no solo en la tecnología elegida.

### Objetivos

**General.** Desarrollar una solución informática que permita registrar, asignar, atender y consultar solicitudes de servicios universitarios, aplicando técnicas de Ingeniería de Software.

**Específicos.**

1. Autenticar usuarios y controlar el acceso mediante cuatro roles.
2. Gestionar usuarios, roles y categorías de solicitudes.
3. Registrar solicitudes con categoría, descripción y prioridad, asignando código y fecha.
4. Asignar y reasignar responsables conservando el historial de asignaciones.
5. Garantizar transiciones de estado válidas mediante una máquina de estados.
6. Registrar observaciones, soluciones e historial de movimientos.
7. Emitir notificaciones internas ante eventos relevantes.
8. Producir reportes por estado, categoría, prioridad, funcionario y periodo.
9. Verificar la calidad con pruebas automatizadas, linter, tipos y build.

### Alcance y límites

**Alcance:** aplicación web con persistencia PostgreSQL en Supabase (xrdhgopgkpqompsmvwam), autenticación, permisos por rol, siete módulos funcionales, reglas de negocio en servidor, notificaciones internas, reportes con gráficos, documentación UML y pruebas.

**Límites:** sin envío de correo (opcional en el documento), sin SMS, sin pasarelas de pago, sin correo transaccional, sin control de SLAs ni soporte multicampus. Supabase aporta la base relacional y la autenticación.

### Actores

| Actor | Responsabilidad principal |
|---|---|
| Administrador | Usuarios, roles, categorías, parámetros, asignación, reapertura y reportes |
| Estudiante | Registra solicitudes y consulta exclusivamente las propias |
| Funcionario | Atiende solicitudes asignadas, registra observaciones y soluciones, cambia estados permitidos |
| Supervisor | Consulta indicadores, reportes y estado general; puede asignar y realizar transiciones permitidas |

### Modelo de proceso

Scrum adaptado a cinco entregas académicas. Cada entrega produce un incremento verificable: planificación, análisis, diseño, implementación/pruebas e informe final. Se eligió porque el enunciado exige entregables por etapas, un equipo de tres integrantes y evidencia versionada en Git.

### Cronograma y responsabilidades

Detalle en `docs/planificacion/plan-proyecto.md`. Los nombres de los tres integrantes y las fechas quedan como campos editables; las responsabilidades se distribuyen por módulos sin inventar identidades.

### Riesgos y mitigación

Los riesgos (cambio de alcance, pérdida de datos, permisos incompletos, complejidad de estados, dependencias externas, disponibilidad del equipo y conectividad del pooler) y sus mitigaciones están en `docs/planificacion/plan-proyecto.md`.

---

## Entrega 2. Análisis

### Requisitos funcionales RF01–RF11

Los once requisitos funcionales del documento están implementados y trazados en `docs/requisitos/matriz-trazabilidad.md`: RF01 autenticación/roles; RF02 usuarios/roles; RF03 categorías; RF04 registro; RF05 consulta propia; RF06 consulta de asignadas; RF07 estados; RF08 observaciones/solución; RF09 historial; RF10 notificaciones; RF11 reportes.

### Requisitos no funcionales

Seguridad (Supabase Auth + RBAC), usabilidad (panel por rol, filtros, estados visuales), integridad (FK, transacciones, reglas centralizadas), disponibilidad (sin servicios de pago), mantenibilidad (módulos y capas) y rendimiento (índices, paginación, `groupBy`).

### Reglas de negocio

Implementadas en `src/modules/solicitudes/estados.ts` y en los servicios; ver `docs/analisis/analisis-sistema.md`. Incluyen autenticación obligatoria, categoría válida, estado inicial `REGISTRADA`, asignación solo por autorizados, solución obligatoria para `RESUELTA`, inmutabilidad de `CERRADA` salvo reapertura administrativa, historial obligatorio, aislamiento de estudiantes y funcionarios, y validación de campos.

### Historias de usuario y casos de uso

11 historias de usuario con criterios de aceptación y tres casos de uso detallados (registrar, asignar, resolver/cerrar) en `docs/analisis/analisis-sistema.md`. Diagrama de casos de uso en `docs/diagramas/casos-de-uso.mmd`.

### Modelos de análisis y base de datos

8 entidades: Usuario, Rol, Categoría, Solicitud, Asignación, HistorialSolicitud, Observación y Notificación, con atributos, operaciones, responsabilidades, relaciones y multiplicidades en `docs/diagramas/clases.mmd`. Modelo ER con claves primarias, foráneas, restricciones e índices en `prisma/schema.prisma` y `docs/diagramas/entidad-relacion.mmd`. Flujo principal en `docs/diagramas/actividades.mmd`.

### Ciclo de vida

`REGISTRADA → ASIGNADA → EN_PROCESO → RESUELTA → CERRADA`, más `RECHAZADA` y `REABIERTA` con condiciones explícitas. Diagrama en `docs/diagramas/estados.mmd`.

---

## Entrega 3. Diseño

### Arquitectura y justificación

Monolito modular Next.js 15 con App Router: presentación (React/Tailwind), HTTP (route handlers), dominio (servicios + máquina de estados + RBAC + Zod) y persistencia (Prisma/PostgreSQL en Supabase). Justificación completa en `docs/diseno/diseno-sistema.md`; diagrama en `docs/diagramas/arquitectura.mmd`.

### Componentes y responsabilidades

Siete módulos funcionales con servicios separados; interfaz construida con componentes pequeños (`AppShell`, tablas, formularios, filtros, gráficos, centro de notificaciones). Matriz de responsabilidades y colaboraciones en `docs/diseno/diseno-sistema.md`.

### Diseño orientado a objetos

Diagrama de clases con atributos, operaciones, relaciones y multiplicidades en `docs/diagramas/clases.mmd`. Las entidades Prisma conservan datos; las operaciones de negocio viven en servicios. Patrones aplicados: **Service/Repository** (acceso y reglas centralizados, inyección del actor para pruebas) y **Strategy** (transiciones por estado con requisitos configurables), más el mapper DTO.

### Diseño relacional

8 tablas con claves foráneas e índices; la información histórica se conserva desactivando asignaciones y creando registros inmutables de historial y observaciones. Detalle en `prisma/schema.prisma` y `docs/diagramas/entidad-relacion.mmd`.

### Interfaces

Seis prototipos implementados: panel por rol, listado filtrable, detalle con acciones, formulario de registro, reportes y notificaciones. Son pantallas funcionales conectadas a la base de datos, no bocetos.

---

## Entrega 4. Implementación y pruebas

### Tecnologías

Next.js 15, React 19, TypeScript estricto, Tailwind CSS, Prisma 6 + PostgreSQL (Supabase), Supabase Auth, Zod, Vitest, Recharts, Git. Contrato HTTP documentado en `docs/diseno/api-contract.md`.

### Módulos implementados y funcionamiento

Autenticación y usuarios; categorías; registro de solicitudes; asignación y atención; seguimiento e historial; notificaciones internas; reportes y estadísticas. Todas las escrituras pasan por servicios en servidor; nunca se simulan operaciones en el cliente.

### Seguridad

Supabase Auth gestiona contraseñas y sesión con cookies `@supabase/ssr`; la confirmación por email está desactivada; verificación del usuario activo en BD en cada petición; matriz RBAC en `src/lib/rbac.ts`; validación con Zod en servidor; aislamiento de datos por `solicitanteId` o asignación activa; protección de rutas en layout y API; sin credenciales en el código (`.env.example`).

### Evidencias y resultados

- `npm test`: **30/30** pruebas correctas sobre Postgres (Docker de pruebas).
- `python3 scripts/verificacion_http.py`: **25/25** comprobaciones correctas sobre la app en ejecución.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`: correctos.
- Registros en `evidencias/`; detalle en `docs/pruebas/resultados-pruebas.md`.

### Casos de prueba

20 casos CP-01 a CP-20 en `docs/pruebas/plan-pruebas.md`, cubiertos por pruebas unitarias/integración y verificación HTTP, incluido el intento de acceso a una solicitud ajena manipulando manualmente la URL.

---

## Entrega 5. Informe final y sustentación

### Descripción de la solución

Aplicación web que centraliza el ciclo de vida de las solicitudes universitarias con persistencia real, reglas de negocio ejecutadas en servidor, permisos por rol, historial inmutable, notificaciones internas y reportes con datos reales.

### Comparación entre alcance inicial y resultado

| Alcance inicial | Resultado |
|---|---|
| Cuatro roles | Implementados y probados |
| RF01–RF11 | Implementados y trazados |
| Seis clases mínimas | 8 entidades + servicios |
| Cinco módulos mínimos | 7 módulos |
| BD relacional | PostgreSQL en Supabase con Prisma, FK e índices |
| Ciclo de vida | 7 estados con transiciones validadas |
| Correo opcional | No implementado; notificaciones internas sí |
| Pruebas y evidencia | 31 pruebas + 25 comprobaciones HTTP |

No se declaró cambio de alcance que requiera justificación adicional; el correo quedó fuera desde el enunciado por ser opcional.

### Arquitectura definitiva y tecnologías

Idénticas a las descritas en la Entrega 3; la arquitectura definitiva quedó registrada en `docs/diagramas/arquitectura.mmd` y la justificación en `docs/diseno/diseno-sistema.md`.

### Resultados de calidad

Todos los comandos de calidad ejecutados terminaron sin errores. No se afirma cobertura de pruebas de navegador Playwright porque no se ejecutaron; se sustituyeron por comprobaciones HTTP reales.

### Enlace al repositorio

https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias

Despliegue realizado con Vercel CLI en el equipo `dacc-codes-projects`, proyecto `sistema-gestion-solicitudes-universitarias`, URL de producción: https://sistema-gestion-solicitudes-univers.vercel.app. La base es PostgreSQL en Supabase (proyecto `xrdhgopgkpqompsmvwam`), conectada mediante Transaction pooler; la confirmación por email está desactivada y el login fue verificado en producción con los cuatro roles de demostración.

### Manual de instalación

```bash
cd ~/Documentos/Sistema-Gestion-Solicitudes-Universitarias
cp .env.example .env          # ajuste AUTH_SECRET con: openssl rand -base64 32
npm install
npx prisma migrate deploy     # o: npm run db:push
npm run db:seed
npm run dev                   # http://localhost:3000
```

Para producción local: `npm run build && npm start`. Pruebas: `npm test` y `python3 scripts/verificacion_http.py` (con la app en ejecución).

### Manual de usuario (resumen)

1. Ingrese en `/login` con una cuenta de demostración o regístrese como estudiante en `/registro`.
2. **Estudiante:** "Nueva solicitud" → elija categoría y prioridad → describa el caso → copie el código generado → siga el estado en "Mis solicitudes".
3. **Administrador:** en "Usuarios" cree/editar cuentas y roles; en "Categorías" administre el catálogo; en el detalle de una solicitud, asigne responsables, reasigne y reabra casos cerrados.
4. **Funcionario:** abra "Solicitudes asignadas", registre observaciones y la solución, y avance el estado según el ciclo de vida.
5. **Supervisor:** consulte "Reportes", aplique filtros y exporte visualmente los gráficos; puede asignar responsables y realizar transiciones permitidas.
6. En "Notificaciones" marque avisos como leídos; en "Mi perfil" consulte sus permisos.

### Usuarios de demostración

| Rol | Correo | Contraseña (solo desarrollo) |
|---|---|---|
| Administrador | admin@demo.edu | `Admin123!` |
| Estudiante | estudiante@demo.edu | `Estudiante123!` |
| Funcionario | funcionario@demo.edu | `Funcionario123!` |
| Supervisor | supervisor@demo.edu | `Supervisor123!` |

Estas credenciales son exclusivas de desarrollo y no deben reutilizarse en producción.
