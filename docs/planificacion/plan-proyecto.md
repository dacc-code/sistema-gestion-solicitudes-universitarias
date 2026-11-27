# Planificación del proyecto

## Nombre y descripción del problema

**Sistema de Gestión de Servicios y Solicitudes Universitarias.** La universidad recibe solicitudes por correo, mensajería instantánea y atención presencial. Esta dispersión impide registrar, asignar, atender, controlar tiempos y elaborar estadísticas de forma confiable.

## Justificación

Centralizar el ciclo de vida de las solicitudes reduce la pérdida de información, hace trazable cada cambio de estado y permite al supervisor tomar decisiones con datos reales. El proyecto aplica análisis, diseño orientado a objetos, gestión de proyectos, seguridad y pruebas.

## Objetivos

- **General:** desarrollar una solución informática para registrar, asignar, atender y consultar solicitudes de servicios universitarios aplicando Ingeniería de Software.
- **Específicos:** (1) autenticar y autorizar cuatro roles; (2) gestionar usuarios y categorías; (3) registrar solicitudes con categoría y prioridad; (4) asignar responsables y conserve historial; (5) validar transiciones de estado; (6) notificar eventos; (7) generar reportes; (8) verificar calidad con pruebas automatizadas.

## Alcance y límites

**Alcance:** aplicación web local con SQLite, autenticación, RBAC, siete módulos funcionales, máquina de estados, notificaciones internas, reportes, documentación y pruebas.

**Límites:** no se integra con correo institucional (el correo es opcional según el docente); no se implementan envíos SMS ni pasarelas de pago; no se despliega a servidores externos; no se incluye un sistema de tickets multicampus ni control de tiempos de respuesta con SLAs.

## Actores

| Actor | Responsabilidad |
|---|---|
| Administrador | Usuarios, roles, categorías, parámetros, asignación, reapertura y reportes |
| Estudiante | Registro y consulta exclusiva de sus solicitudes |
| Funcionario | Atención de solicitudes asignadas, observaciones, soluciones y estados permitidos |
| Supervisor | Indicadores, reportes, consulta global, asignación y transiciones permitidas |

## Modelo de proceso seleccionado

**Scrum adaptado a entregas académicas**, con cinco sprints que corresponden a las cinco entregas del docente. Cada sprint produce un incremento verificable (planificación, análisis, diseño, implementación/pruebas e informe final).

**Justificación:** el enunciado exige entregables por etapas y un equipo de tres integrantes; Scrum adaptado permite planificar, ejecutar, revisar y ajustar en cada entrega sin requerir despliegues continuos ni infraestructura adicional.

## Cronograma (fechas editables)

| Sprint / Entrega | Periodo | Entregable | Estado |
|---|---|---|---|
| 1. Inicio y planificación | ____________ | Problema, objetivos, alcance, actores, modelo, cronograma, riesgos | Documentado |
| 2. Análisis | ____________ | RF/RN, reglas, historias, casos de uso, ER, estados, flujo | Documentado |
| 3. Diseño | ____________ | Arquitectura, clases, BD, interfaces, patrones | Documentado |
| 4. Implementación y pruebas | ____________ | Aplicación funcional, seed, pruebas y evidencias | Documentado y ejecutado |
| 5. Informe y sustentación | 28 de noviembre de 2026 | Informe final, matriz de cumplimiento, manuales | Documentado |

## Distribución de responsabilidades (nombres editables)

| Integrante | Nombre | Responsabilidades |
|---|---|---|
| Dickson Carrillo | ____________________ | Planificación, arquitectura, base de datos, autenticación, permisos y despliegue |
| Gabriela Calderon | ____________________ | Análisis de requisitos, casos de uso, modelado UML y diseño de interfaces |
| Angel Garrido | ____________________ | Implementación de interfaz, pruebas, control de calidad y documentación |

Todos los integrantes deben conocer el proyecto y participar en la sustentación, según el documento del docente.

## Riesgos y mitigación

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Cambio de alcance o requisitos del docente | Media | Alto | Matriz de trazabilidad y registro de decisiones en el informe |
| Pérdida de datos por errores en la BD | Baja | Alto | Migraciones versionadas, transacciones y seed reproducible |
| Fallos de seguridad por permisos incompletos | Media | Alto | RBAC centralizado, validación en servidor y pruebas de aislamiento |
| Complejidad de la máquina de estados | Media | Medio | Transiciones centralizadas y pruebas por regla de negocio |
| Dependencia de servicios externos | Baja | Medio | Stack local; notificaciones internas antes que correo |
| Integrantes con disponibilidad limitada | Media | Medio | Responsabilidades por módulo y entregables versionados en Git |
| Conectividad a PostgreSQL desde Vercel | Media | Medio | Documentar migración a PostgreSQL cambiando solo proveedor y `DATABASE_URL` |
