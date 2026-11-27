import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { AppError } from "@/lib/errors";
import {
  agregarObservacion,
  asignarSolicitud,
  cambiarEstado,
  crearSolicitud,
  listarSolicitudes,
  obtenerHistorial,
  obtenerSolicitud,
} from "@/modules/solicitudes/service";
import { base } from "./helpers";

const inputValido = {
  categoriaId: () => base.categoriaId,
  descripcion: "Solicitud de prueba con descripción suficiente para validación",
  prioridad: "MEDIA" as const,
};

async function nuevaSolicitud() {
  return crearSolicitud(base.estudiante, {
    ...inputValido,
    categoriaId: inputValido.categoriaId(),
  });
}

async function llevarAEnProceso(solicitudId: string, conSolucion = true) {
  await asignarSolicitud(base.admin, solicitudId, {
    funcionarioId: base.funcionario.id,
    motivo: "Prueba de asignación",
  });
  await cambiarEstado(base.admin, solicitudId, {
    estado: "ASIGNADA",
    observacion: "Responsable asignado correctamente",
  });
  await cambiarEstado(base.funcionario, solicitudId, {
    estado: "EN_PROCESO",
    observacion: "Iniciando la atención",
  });
  if (conSolucion) {
    await agregarObservacion(base.funcionario, solicitudId, {
      contenido: "Se revisó el caso y se aplicó la solución correspondiente",
      tipo: "SOLUCION",
    });
  }
}

describe("Módulo de solicitudes y reglas de negocio", () => {
  it("RF04: un estudiante autenticado registra una solicitud en estado REGISTRADA con código y fecha", async () => {
    const s = await nuevaSolicitud();
    expect(s.estado).toBe("REGISTRADA");
    expect(s.codigo).toMatch(/^SOL-\d{4}-0001$/);
    expect(new Date(s.fechaRegistro).getTime()).toBeGreaterThan(0);
    expect(s.solicitanteId).toBe(base.estudiante.id);
    expect(s.responsable).toBeNull();
  });

  it("RN02/RN10: rechaza descripción corta y categoría inexistente", async () => {
    await expect(
      crearSolicitud(base.estudiante, {
        categoriaId: base.categoriaId,
        descripcion: "Corto",
        prioridad: "MEDIA",
      }),
     ).rejects.toBeInstanceOf(ZodError);
    await expect(
      crearSolicitud(base.estudiante, {
        categoriaId: "categoria-inexistente",
        descripcion: inputValido.descripcion,
        prioridad: "MEDIA",
             }),
     ).rejects.toMatchObject({ status: 400 });
  });

  it("RN08: el estudiante solo ve sus propias solicitudes (id manual y listado)", async () => {
    const s = await nuevaSolicitud();
    await expect(obtenerSolicitud(base.estudiante2, s.id)).rejects.toMatchObject({
      status: 404,
    });
    const listado = await listarSolicitudes(base.estudiante2);
    expect(listado.total).toBe(0);
    const propio = await listarSolicitudes(base.estudiante);
    expect(propio.total).toBe(1);
  });

  it("RN09: el funcionario solo consulta solicitudes asignadas", async () => {
    const s = await nuevaSolicitud();
    await expect(obtenerSolicitud(base.funcionario, s.id)).rejects.toMatchObject({
      status: 404,
    });
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario2.id });
    await expect(obtenerSolicitud(base.funcionario, s.id)).rejects.toMatchObject({
      status: 404,
    });
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    expect((await obtenerSolicitud(base.funcionario, s.id)).id).toBe(s.id);
  });

  it("RN04: solo administrador/supervisor asigna y reasigna responsables", async () => {
    const s = await nuevaSolicitud();
    await expect(
      asignarSolicitud(base.funcionario, s.id, { funcionarioId: base.funcionario.id }),
    ).rejects.toMatchObject({ status: 403 });
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    await asignarSolicitud(base.supervisor, s.id, {
      funcionarioId: base.funcionario2.id,
      motivo: "Reasignación por carga de trabajo",
    });
    const actualizada = await obtenerSolicitud(base.admin, s.id);
    expect(actualizada.responsable?.id).toBe(base.funcionario2.id);
    expect(actualizada.asignaciones.filter((a) => a.activa)).toHaveLength(1);
    expect(actualizada.asignaciones).toHaveLength(2);
  });

  it("RN04b: no se puede asignar un usuario que no sea funcionario activo", async () => {
    const s = await nuevaSolicitud();
    await expect(
      asignarSolicitud(base.admin, s.id, { funcionarioId: base.estudiante.id }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("RN03/RN07: ASIGNADA requiere responsable previo y guarda historial con usuario y motivo", async () => {
    const s = await nuevaSolicitud();
    await expect(
      cambiarEstado(base.admin, s.id, {
        estado: "ASIGNADA",
        observacion: "Sin responsable",
      }),
    ).rejects.toMatchObject({ code: "ASSIGNMENT_REQUIRED" });
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    await cambiarEstado(base.admin, s.id, {
      estado: "ASIGNADA",
      observacion: "Asignación confirmada para prueba",
    });
    const historial = await obtenerHistorial(base.admin, s.id);
    expect(historial).toHaveLength(2);
    expect(historial[0].estadoNuevo).toBe("ASIGNADA");
    expect(historial[0].usuarioId).toBe(base.admin.id);
    expect(historial[0].observacion).toContain("Asignación confirmada");
  });

  it("RN03: no se permiten transiciones arbitrarias (REGISTRADA → RESUELTA)", async () => {
    const s = await nuevaSolicitud();
    await expect(
      cambiarEstado(base.admin, s.id, {
        estado: "RESUELTA",
        observacion: "Intento de salto de etapa",
      }),
    ).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
  });

  it("RN09b: un funcionario no asignado no puede transicionar", async () => {
    const s = await nuevaSolicitud();
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    await cambiarEstado(base.admin, s.id, {
      estado: "ASIGNADA",
      observacion: "Asignada al funcionario correcto",
    });
    await expect(
      cambiarEstado(base.funcionario2, s.id, {
        estado: "EN_PROCESO",
        observacion: "Intento de abordar solicitud ajena",
      }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("RN05: RESUELTA exige solución o observación final", async () => {
    const s = await nuevaSolicitud();
    await llevarAEnProceso(s.id, false);
    await expect(
      cambiarEstado(base.funcionario, s.id, {
        estado: "RESUELTA",
        observacion: "Sin solución registrada",
      }),
    ).rejects.toMatchObject({ code: "SOLUTION_REQUIRED" });
    await agregarObservacion(base.funcionario, s.id, {
      contenido: "Se instaló el equipo y se verificó su funcionamiento",
      tipo: "SOLUCION",
    });
    const resuelta = await cambiarEstado(base.funcionario, s.id, {
      estado: "RESUELTA",
      observacion: "Solución aplicada y verificada",
    });
    expect(resuelta.estado).toBe("RESUELTA");
    expect(resuelta.solucion).toContain("Se instaló");
  });

  it("RN05b: la solución puede enviarse junto con la transición", async () => {
    const s = await nuevaSolicitud();
    await llevarAEnProceso(s.id, false);
    const resuelta = await cambiarEstado(base.funcionario, s.id, {
      estado: "RESUELTA",
      observacion: "Cierre del caso con solución",
      solucion: "Se entregó la constancia al estudiante",
    });
    expect(resuelta.solucion).toBe("Se entregó la constancia al estudiante");
  });

  it("RN06: una solicitud CERRADA no admite observaciones, asignaciones ni cambios", async () => {
    const s = await nuevaSolicitud();
    await llevarAEnProceso(s.id);
    await cambiarEstado(base.funcionario, s.id, {
      estado: "RESUELTA",
      observacion: "Atención finalizada",
    });
    await cambiarEstado(base.admin, s.id, {
      estado: "CERRADA",
      observacion: "Cierre administrativo del caso",
    });
    await expect(
      agregarObservacion(base.admin, s.id, { contenido: "Intento posterior" }),
    ).rejects.toMatchObject({ code: "CLOSED_REQUEST" });
    await expect(
      asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario2.id }),
    ).rejects.toMatchObject({ code: "CLOSED_REQUEST" });
    await expect(
      cambiarEstado(base.admin, s.id, {
        estado: "EN_PROCESO",
        observacion: "Intento de retroceso",
      }),
    ).rejects.toMatchObject({ code: "CLOSED_REQUEST" });
  });

  it("RN06b: solo el administrador puede reabrir una solicitud cerrada", async () => {
    const s = await nuevaSolicitud();
    await llevarAEnProceso(s.id);
    await cambiarEstado(base.funcionario, s.id, {
      estado: "RESUELTA",
      observacion: "Finalizada",
    });
    await cambiarEstado(base.admin, s.id, {
      estado: "CERRADA",
      observacion: "Cerrada",
    });
    await expect(
      cambiarEstado(base.supervisor, s.id, {
        estado: "REABIERTA",
        observacion: "Reapertura no autorizada",
      }),
    ).rejects.toMatchObject({ code: "ROLE_NOT_ALLOWED" });
    const reabierta = await cambiarEstado(base.admin, s.id, {
      estado: "REABIERTA",
      observacion: "Reapertura autorizada por nueva evidencia",
    });
    expect(reabierta.estado).toBe("REABIERTA");
    expect(reabierta.solucion).toBeNull();
  });

  it("RF08: observaciones y soluciones se conservan con autor y fecha", async () => {
    const s = await nuevaSolicitud();
    await agregarObservacion(base.estudiante, s.id, {
      contenido: "Aporte adicional del solicitante",
    });
    const conObs = await obtenerSolicitud(base.estudiante, s.id);
    expect(conObs.observaciones).toHaveLength(1);
    expect(conObs.observaciones[0].usuarioId).toBe(base.estudiante.id);
    expect(new Date(conObs.observaciones[0].fecha).getTime()).toBeGreaterThan(0);
    await expect(
      agregarObservacion(base.estudiante, s.id, {
        contenido: "Intento de registrar solución",
        tipo: "SOLUCION",
      }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("RF10: se generan notificaciones internas en registro, asignación y cambio de estado", async () => {
    const s = await nuevaSolicitud();
    const { listarNotificaciones } = await import("@/modules/notificaciones/service");
    const notisAdmin = await listarNotificaciones(base.admin);
    expect(notisAdmin.total).toBeGreaterThanOrEqual(1);
    expect(notisAdmin.items[0].tipo).toBe("REGISTRO");

    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    const notisFuncionario = await listarNotificaciones(base.funcionario);
    expect(notisFuncionario.items.some((n) => n.tipo === "ASIGNACION")).toBe(true);
    const notisEstudiante = await listarNotificaciones(base.estudiante);
    expect(notisEstudiante.items.some((n) => n.tipo === "ASIGNACION")).toBe(true);

    await cambiarEstado(base.admin, s.id, {
      estado: "ASIGNADA",
      observacion: "Notificación de cambio de estado",
    });
    const notisEstado = await listarNotificaciones(base.estudiante);
    expect(notisEstado.items.some((n) => n.tipo === "ESTADO")).toBe(true);
  });

  it("RF11: filtros por estado, prioridad, categoría y texto funcionan sobre datos reales", async () => {
    const s1 = await nuevaSolicitud();
    await crearSolicitud(base.estudiante, {
      categoriaId: base.categoria2Id,
      descripcion: "Solicitud urgente de certificado de prueba",
      prioridad: "URGENTE",
    });
    expect((await listarSolicitudes(base.admin, { estado: "REGISTRADA" })).total).toBe(2);
    expect((await listarSolicitudes(base.admin, { prioridad: "URGENTE" })).total).toBe(1);
    expect((await listarSolicitudes(base.admin, { categoriaId: base.categoria2Id })).total).toBe(1);
    expect((await listarSolicitudes(base.admin, { q: s1.codigo })).total).toBe(1);
    expect((await listarSolicitudes(base.admin, { q: "certificado" })).total).toBe(1);
  });

  it("RF09: el historial es persistente y consultable con todos sus campos", async () => {
    const s = await nuevaSolicitud();
    await asignarSolicitud(base.admin, s.id, { funcionarioId: base.funcionario.id });
    await cambiarEstado(base.admin, s.id, {
      estado: "ASIGNADA",
      observacion: "Primer movimiento",
    });
    await cambiarEstado(base.funcionario, s.id, {
      estado: "EN_PROCESO",
      observacion: "Segundo movimiento",
    });
    const historial = await obtenerHistorial(base.estudiante, s.id);
    expect(historial).toHaveLength(3);
    expect(historial.map((h) => h.estadoNuevo)).toEqual([
      "EN_PROCESO",
      "ASIGNADA",
      "REGISTRADA",
    ]);
    expect(historial.every((h) => h.usuarioNombre && h.fecha && h.observacion)).toBe(true);
  });

  it("El supervisor tiene acceso global con permisos de gestión limitados", async () => {
    const s = await nuevaSolicitud();
    expect((await obtenerSolicitud(base.supervisor, s.id)).id).toBe(s.id);
    await asignarSolicitud(base.supervisor, s.id, { funcionarioId: base.funcionario.id });
    expect((await obtenerSolicitud(base.admin, s.id)).responsable?.id).toBe(base.funcionario.id);
    await expect(
      agregarObservacion(base.supervisor, s.id, {
        contenido: "Intento de registrar solución como supervisor",
        tipo: "SOLUCION",
      }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("Errores de negocio usan AppError con código estable", async () => {
    const s = await nuevaSolicitud();
    try {
      await cambiarEstado(base.admin, s.id, {
        estado: "CERRADA",
        observacion: "Salto inválido",
      });
      throw new Error("No lanzó excepción");
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe("INVALID_TRANSITION");
    }
  });
});
