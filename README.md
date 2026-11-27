# Sistema de Gestión de Servicios y Solicitudes Universitarias

Aplicación web académica para centralizar solicitudes universitarias: registro, asignación, atención, historial, notificaciones internas y reportes. Proyecto final de Ingeniería del Software.

## Tecnologías

Next.js 15 (App Router) · React 19 · TypeScript estricto · Tailwind CSS · Prisma 6 + SQLite · Zod · bcryptjs · jose · Vitest · Recharts · Git.

Justificación completa en `docs/diseno/diseno-sistema.md`; contrato HTTP en `docs/diseno/api-contract.md`.

## Requisitos previos

- Node.js 20+ (verificado con Node 26.13.1).
- npm (verificado con 12.2.3).
- Git.

## Instalación y ejecución

```bash
cd ~/Documentos/Sistema-Gestion-Solicitudes-Universitarias
cp .env.example .env
# Edite AUTH_SECRET. Para generar uno: openssl rand -base64 32
npm install
npx prisma migrate deploy        # aplica prisma/migrations
npm run db:seed                 # roles, usuarios, categorías y solicitudes demo
npm run dev                     # http://localhost:3000
```

Producción local:

```bash
npm run build
npm start                       # http://localhost:3000
```

Si prefiere sincronizar el esquema directamente: `npm run db:push`.

## Usuarios de demostración (solo desarrollo)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@demo.edu | `Admin123!` |
| Estudiante | estudiante@demo.edu | `Estudiante123!` |
| Funcionario | funcionario@demo.edu | `Funcionario123!` |
| Supervisor | supervisor@demo.edu | `Supervisor123!` |

También existen `estudiante2@demo.edu`, `funcionario2@demo.edu` (contraseña según su rol) para probar aislamiento y reasignación. **No reutilizar estas credenciales en producción.**

## Roles y permisos

- **Administrador:** usuarios, roles, categorías, solicitudes, asignación, observaciones, soluciones, estados, reapertura y reportes.
- **Estudiante:** crear solicitudes, ver solo las propias y observar en ellas.
- **Funcionario:** ver solo solicitudes asignadas, observar, solucionar y transicionar las permitidas.
- **Supervisor:** consulta global, reportes, asignación/reasignación y transiciones permitidas; no puede crear usuarios ni categorías ni registrar soluciones.

## Módulos

1. Autenticación y usuarios (`src/lib/auth.ts`, `src/modules/usuarios`).
2. Categorías (`src/modules/categorias`).
3. Registro de solicitudes (`src/modules/solicitudes`).
4. Asignación y atención (servicios de solicitudes).
5. Seguimiento e historial (`HistorialSolicitud`).
6. Notificaciones internas (`src/modules/notificaciones`).
7. Reportes y estadísticas (`src/modules/reportes`).

Ciclo de vida: `REGISTRADA → ASIGNADA → EN_PROCESO → RESUELTA → CERRADA`, con `RECHAZADA` y `REABIERTA` bajo condiciones definidas en `src/modules/solicitudes/estados.ts`.

## Comandos de calidad

```bash
npm test                              # pruebas unitarias y de integración (Vitest)
npm run lint                          # ESLint
npx tsc --noEmit                      # verificación de TypeScript
npm run build                         # build de producción
python3 scripts/verificacion_http.py  # 25 comprobaciones HTTP (requiere app en :3100)
```

Para la verificación HTTP, ejecute antes `npm run build && npm start -- -p 3100`.

## Estructura

```text
src/app/                 Rutas App Router (login, dashboard, solicitudes, categorías, usuarios, reportes, API)
src/components/          Componentes UI y por módulo
src/modules/             Servicios de dominio, esquemas y máquina de estados
src/lib/                 Prisma, autenticación, RBAC, errores, utilidades
src/types/               DTOs compartidos
prisma/                  schema.prisma, migración y seed
docs/                    requisitos, analisis, diseno, diagramas, pruebas, planificacion, informes
tests/backend/           Pruebas Vitest con base aislada
evidencias/              Resultados reales de ejecución
scripts/                 Verificación HTTP
public/                  Recursos estáticos
```

## Documentación

- Entregables completos (una sola documento, con los tres integrantes): `docs/ENTREGABLES.md` y `docs/ENTREGABLES.docx`.
- Informe final: `docs/INFORME_FINAL.md` y `docs/INFORME_FINAL.docx`.
- Matriz de cumplimiento: `docs/MATRIZ_CUMPLIMIENTO.md`.
- Trazabilidad: `docs/requisitos/matriz-trazabilidad.md`.
- Diagramas: `docs/diagramas/`.
- Plan de pruebas y resultados: `docs/pruebas/`.

## Seguridad y configuración

Ninguna credencial está codificada. `.env` está ignorado por Git; use `.env.example` como plantilla. La cookie de sesión es httpOnly, sameSite=lax y se marca `secure` cuando la petición llega por HTTPS. Las contraseñas se almacenan con bcrypt y la sesión se firma con HS256 usando `AUTH_SECRET`.

Repositorio: https://github.com/dacc-code/sistema-gestion-solicitudes-universitarias (público). No se subieron credenciales: `.env`, `.env.local` y `.vercel` están ignorados.

## Despliegue en Vercel

Proyecto: `dacc-codes-projects/sistema-gestion-solicitudes-universitarias`  
URL de producción: https://sistema-gestion-solicitudes-univers.vercel.app

Desplegado con `vercel --prod --yes` desde esta carpeta. Variables configuradas en Production/Preview/Development: `AUTH_SECRET` (secreto aleatorio) y `DATABASE_URL=file:/tmp/sg-universitaria.db`.

**Limitación de la demo:** en Vercel (serverless) SQLite se inicializa automáticamente en `/tmp` con esquema y datos de demostración, pero **los datos se reinician** cuando se recicla la instancia. Para persistencia real, configure una URL de PostgreSQL compatible con Prisma y cambie el proveedor en `prisma/schema.prisma`.

El proyecto tiene activada la **protección de despliegue de Vercel**: para acceder desde la CLI use `vercel curl <url>`; si desea acceso público sin autenticación de Vercel, desactive esa protección en el dashboard del proyecto.
