# Resultados reales de pruebas

Fecha de ejecución: 27 de noviembre de 2026. Entorno: Node 26.13.1, npm 12.2.3, Linux.Proyecto: `~/Documentos/Sistema-Gestion-Solicitudes-Universitarias`.

## Resumen

| Comprobación | Comando | Resultado |
|---|---|---|
| Pruebas unitarias y de integración | `npm test` | **30/30 correctas** (2 archivos, Postgres local vía Docker) |
| Verificación HTTP end-to-end | `python3 scripts/verificacion_http.py` | **25/25 correctas** |
| Linter | `npm run lint` | Correcto, sin advertencias ni errores |
| Verificación de tipos | `npx tsc --noEmit` | Correcta, sin errores |
| Build de producción | `npm run build` | Correcto, 20 páginas estáticas/dinámicas generadas |

Los registros completos están en `evidencias/pruebas-vitest.txt`, `evidencias/lint.txt`, `evidencias/typecheck.txt`, `evidencias/build.txt` y `evidencias/verificacion-http.txt`.

## Detalle de la verificación HTTP

25 comprobaciones sobre la aplicación en ejecución (`next start` en el puerto 3100), con cookies de sesión reales:

- Sin sesión: API protegida → 401.
- Login admin, estudiante y supervisor → 200 con el rol correcto; funcionario → 200.
- Páginas `/dashboard`, `/categorias`, `/usuarios` y `/reportes` → 200 con contenido esperado.
- Reporte con 8 solicitudes iniciales del seed → totales coherentes; tras la verificación se creó una solicitud adicional.
- Estudiante crea solicitud `SOL-2026-0010`; otro estudiante recibe 404 tanto en API como en la página de detalle.
- Asignación por administrador → 200; transición a `ASIGNADA` → 200; a `EN_PROCESO` por funcionario asignado → 200.
- `RESUELTA` sin solución → 409 `SOLUTION_REQUIRED`; con solución → 200.
- `CERRADA` → 200; nueva observación → 409 `CLOSED_REQUEST`; reapertura por administrador → 200.
- Historial consultado con 6 movimientos, cada uno con usuario y motivo.
- Notificaciones del solicitante: 20 eventos acumulados durante la corrida.
- Supervisor consulta reportes (200) pero no usuarios (403).

## Cobertura de casos del plan

Todos los casos CP-01 a CP-20 del plan están cubiertos por las pruebas automatizadas y/o la verificación HTTP. No se reporta ninguna prueba pendiente dentro del alcance definido.

## Limitaciones de la verificación

- No se ejecutaron pruebas de navegador con Playwright: el alcance académico se cubrió con pruebas HTTP reales sobre páginas renderizadas en servidor y sobre todas las API. Esta limitación se documenta para no afirmar una cobertura no ejecutada.
- El correo electrónico no se implementó porque el documento lo define como opcional; las notificaciones internas sí funcionan y están probadas.
- Los datos de demostración se reinician al final con `prisma migrate reset --force` y `npm run db:seed`; la evidencia conserva los resultados de la corrida.
