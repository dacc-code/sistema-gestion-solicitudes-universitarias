# Matriz de cumplimiento

 Estados: **COMPLETADO**, **PARCIAL**, **PENDIENTE**, **N/A** (no exigido o de alcance opcional según el documento del docente).

## Criterios de evaluación del docente

| Criterio | Peso | Evidencia principal | Estado |
|---|---|---|---|
| Problema, objetivos y planificación | 10 % | `docs/planificacion/plan-proyecto.md`, Entrega 1 del informe | COMPLETADO |
| Análisis y especificación de requisitos | 15 % | `docs/requisitos/matriz-trazabilidad.md`, `docs/analisis/analisis-sistema.md`, RF01–RF11 | COMPLETADO |
| Modelado UML y modelos de análisis | 15 % | 6 diagramas Mermaid en `docs/diagramas/` (casos de uso, clases, ER, estados, actividades, arquitectura) + descripción detallada de 3 casos de uso | COMPLETADO |
| Diseño de arquitectura y diseño OO | 15 % | `docs/diseno/diseno-sistema.md`, patrones Service/Repository y Strategy | COMPLETADO |
| Implementación y funcionamiento | 25 % | `src/`, `prisma/`, seed, 4 roles, 7 módulos, HTTP verificado | COMPLETADO |
| Pruebas y control de calidad | 10 % | 31 pruebas + 25 comprobaciones HTTP + lint/tipos/build | COMPLETADO |
| Métricas, documentación y sustentación | 10 % | `docs/INFORME_FINAL.md`, manuales, matriz, evidencias | COMPLETADO |

## Requisitos funcionales y técnicos

| Requisito | Dónde se implementó | Cómo se verifica | Estado |
|---|---|---|---|
| RF01 Inicio de sesión y control por rol | `src/lib/auth.ts`, `src/lib/rbac.ts`, `src/app/api/auth/*` | Prueba de hash/token, RBAC; HTTP 401 y login de 4 roles | COMPLETADO |
| RF02 Gestión de usuarios y roles | `src/modules/usuarios/service.ts`, `/usuarios` | Pruebas de RBAC, duplicados y último admin; HTTP 403 a supervisor | COMPLETADO |
| RF03 Gestión de categorías | `src/modules/categorias/service.ts`, `/categorias` | Pruebas CRUD y bloqueo por solicitudes abiertas | COMPLETADO |
| RF04 Registro de solicitud | `crearSolicitud`, formulario | Prueba de estado/código/fecha; HTTP `SOL-2026-0010` | COMPLETADO |
| RF05 Consulta de solicitudes propias | `wherePorRol`, `assertAcceso` | Prueba y HTTP: estudiante ajeno recibe 404 | COMPLETADO |
| RF06 Consulta de asignadas | `wherePorRol` para FUNCIONARIO | Prueba de asignación/aislamiento | COMPLETADO |
| RF07 Actualización de estados | `src/modules/solicitudes/estados.ts`, `cambiarEstado` | Pruebas de transiciones inválidas y válidas; HTTP | COMPLETADO |
| RF08 Observaciones y solución | `agregarObservacion`, modelo `Observacion` | Pruebas y HTTP 201/409 | COMPLETADO |
| RF09 Historial de cambios | `HistorialSolicitud` | Pruebas con 3 y 6 movimientos; HTTP | COMPLETADO |
| RF10 Notificaciones internas | `src/modules/notificaciones/service.ts` | Pruebas de eventos y privacidad; HTTP 20 notificaciones | COMPLETADO |
| RF11 Reportes y estadísticas | `src/modules/reportes/service.ts`, `/reportes`, Recharts | Prueba de conteos y HTTP con seed | COMPLETADO |
| Reglas de negocio 1–10 del docente | Servicios y máquina de estados | Ver `docs/requisitos/matriz-trazabilidad.md` | COMPLETADO |
| Datos mínimos de la solicitud | Modelo `Solicitud` + DTO | Código, fecha, solicitante, categoría, descripción, prioridad, responsable, estado, solución/observaciones | COMPLETADO |
| Cuatro roles | `ROLES` en `src/lib/rbac.ts`, seed | Prueba de matriz; login de los 4 roles | COMPLETADO |
| Mínimo seis clases principales | 8 entidades | `docs/diagramas/clases.mmd` y `prisma/schema.prisma` | COMPLETADO |
| Mínimo cinco módulos | 7 módulos | Estructura `src/modules/` | COMPLETADO |
| Base de datos relacional | SQLite + Prisma | Migración `prisma/migrations/...`, FK e índices | COMPLETADO |
| Autenticación y control por roles | Sesión firmada + RBAC | HTTP 401/403; pruebas | COMPLETADO |
| Ciclo de vida implementado | `estados.ts` | Diagrama + pruebas + HTTP | COMPLETADO |
| Repositorio Git | https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias | `git remote -v`, `gh repo view` | COMPLETADO: repositorio público, sin credenciales |
| Despliegue en Vercel | Proyecto `sistema-gestion-solicitudes-universitarias` | `vercel --prod --yes` y `vercel curl`: login 200, reporte 200 con 7 solicitudes | COMPLETADO |
| Al menos dos patrones de diseño | Service/Repository, Strategy, DTO | `docs/diseno/diseno-sistema.md` | COMPLETADO |
| Diagramas acordes al sistema | 7 archivos Mermaid | Revisión contra código y rutas | COMPLETADO |
| Documento original conservado | `docs/requisitos/Proyecto Final Ingenieria de Software.docx` | Copia sin modificar del archivo en Descargas | COMPLETADO |
| Informe Word | `docs/INFORME_FINAL.docx` | Generado desde el informe en Markdown | COMPLETADO |
| Documento único con todos los entregables | `docs/ENTREGABLES.md` y `docs/ENTREGABLES.docx` | Cubre entregas 1–5, datos del equipo y condiciones técnicas | COMPLETADO |
| Envío de correo electrónico | No implementado | El documento lo define como opcional | N/A |
| Pruebas E2E con navegador (Playwright) | No ejecutadas | Se sustituyeron por 25 comprobaciones HTTP reales sobre páginas y API; documentado en resultados | PARCIAL |
| Nombres de integrantes | `docs/ENTREGABLES.md`, informe y plan | Dickson Carrillo, Gabriela Calderon, Angel Garrido | COMPLETADO |
| Enlace al repositorio público | https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias | `gh repo view` | COMPLETADO |

## Criterios principales del solicitante

| Criterio | Estado |
|---|---|
| Aplicación funcional con persistencia real | COMPLETADO |
| Reglas de negocio en backend, no solo UI | COMPLETADO |
| Seguridad: hash, sesión, permisos y aislamiento | COMPLETADO |
| No simulationes de operaciones backend | COMPLETADO |
| Cada botón/formulario/filtro realiza una acción | COMPLETADO |
| Validación frontend y servidor | COMPLETADO |
| Pruebas ejecutadas de verdad, sin afirmar no ejecutadas | COMPLETADO |
| Documentación coherente con lo implementado | COMPLETADO |
