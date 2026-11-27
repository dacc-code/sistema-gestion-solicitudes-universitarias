# Índice de diagramas

Todos los archivos están en formato Mermaid editable (.mmd) y corresponden a funcionalidades implementadas.

| Archivo | Contenido | Código relacionado |
|---|---|---|
| `casos-de-uso.mmd` | Actores y casos de uso de los cuatro roles | `src/lib/rbac.ts`, `src/app/(dashboard)/` |
| `clases.mmd` | 8 clases con atributos, operaciones, relaciones y multiplicidades | `prisma/schema.prisma`, `src/modules/` |
| `entidad-relacion.mmd` | Entidades, claves e índices | `prisma/schema.prisma` |
| `estados.mmd` | Ciclo de vida y transiciones con reglas | `src/modules/solicitudes/estados.ts` |
| `actividades.mmd` | Flujo registro → asignación → atención → cierre/reapertura | `src/modules/solicitudes/service.ts` |
| `arquitectura.mmd` | Capas y componentes | `src/app`, `src/modules`, `src/lib` |

Los casos de uso detallados están en `docs/analisis/analisis-sistema.md` y el contrato HTTP en `docs/diseno/api-contract.md`.
