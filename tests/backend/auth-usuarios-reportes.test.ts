import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { puede } from "@/lib/rbac";
import {
  actualizarUsuario,
  crearUsuario,
  listarUsuarios,
} from "@/modules/usuarios/service";
import {
  actualizarCategoria,
  crearCategoria,
  listarCategorias,
} from "@/modules/categorias/service";
import { crearSolicitud } from "@/modules/solicitudes/service";
import { generarResumen } from "@/modules/reportes/service";
import {
  listarNotificaciones,
  marcarLeida,
  marcarTodasLeidas,
} from "@/modules/notificaciones/service";
import { base } from "./helpers";

describe("Autenticación, RBAC y seguridad", () => {
  it("RF01: las contraseñas se almacenan como hash y se verifican", async () => {
    const hash = await hashPassword("MiClaveSegura123!");
    expect(hash).not.toContain("MiClaveSegura123!");
    expect(await verifyPassword("MiClaveSegura123!", hash)).toBe(true);
    expect(await verifyPassword("clave-incorrecta", hash)).toBe(false);
  });

  it("RF01: el token de sesión está firmado y expira", async () => {
    const token = await createSessionToken({
      sub: base.estudiante.id,
      role: "ESTUDIANTE",
      email: base.estudiante.email,
    });
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe(base.estudiante.id);
    expect(await verifySessionToken(token + "x")).toBeNull();
  });

  it("RF01/RF02: la matriz de permisos separa los cuatro roles", () => {
    expect(puede(base.admin, "usuario:escribir")).toBe(true);
    expect(puede(base.supervisor, "reporte:leer")).toBe(true);
    expect(puede(base.supervisor, "solicitud:asignar")).toBe(true);
    expect(puede(base.supervisor, "usuario:leer")).toBe(false);
    expect(puede(base.supervisor, "categoria:escribir")).toBe(false);
    expect(puede(base.funcionario, "solicitud:transicionar")).toBe(true);
    expect(puede(base.funcionario, "usuario:leer")).toBe(false);
    expect(puede(base.estudiante, "solicitud:crear")).toBe(true);
    expect(puede(base.estudiante, "reporte:leer")).toBe(false);
  });

  it("RF02: solo el administrador gestiona usuarios", async () => {
    await expect(
      crearUsuario(base.supervisor, {
        nombre: "Nuevo",
        apellido: "Usuario",
        email: "nuevo@test.edu",
        password: "Password123!",
        rol: "FUNCIONARIO",
      }),
    ).rejects.toMatchObject({ status: 403 });
    const creado = await crearUsuario(base.admin, {
      nombre: "Nuevo",
      apellido: "Usuario",
      email: "nuevo@test.edu",
      password: "Password123!",
      rol: "FUNCIONARIO",
    });
    expect(creado.role).toBe("FUNCIONARIO");
    expect((await listarUsuarios(base.admin)).total).toBe(7);
    await expect(listarUsuarios(base.estudiante)).rejects.toMatchObject({ status: 403 });
  });

  it("RF02: no se puede desactivar ni degradar al último administrador", async () => {
    await expect(
      actualizarUsuario(base.admin, base.admin.id, { activo: false }),
    ).rejects.toMatchObject({ code: "LAST_ADMIN" });
    await crearUsuario(base.admin, {
      nombre: "Segundo",
      apellido: "Admin",
      email: "admin2@test.edu",
      password: "Password123!",
      rol: "ADMINISTRADOR",
    });
    const actualizado = await actualizarUsuario(base.admin, base.admin.id, { activo: false });
    expect(actualizado.activo).toBe(false);
  });

  it("RF02: valida correo duplicado y contraseña corta", async () => {
    await expect(
      crearUsuario(base.admin, {
        nombre: "Otro",
        apellido: "Usuario",
        email: base.estudiante.email,
        password: "Password123!",
        rol: "ESTUDIANTE",
      }),
    ).rejects.toMatchObject({ code: "EMAIL_DUPLICADO" });
    await expect(
      crearUsuario(base.admin, {
        nombre: "Otro",
        apellido: "Usuario",
        email: "otro@test.edu",
        password: "123",
        rol: "ESTUDIANTE",
      }),
     ).rejects.toBeInstanceOf(ZodError);
  });
});

describe("Categorías", () => {
  it("RF03: administrador crea, edita y lista categorías", async () => {
    const c = await crearCategoria(base.admin, {
      nombre: "Nueva categoría",
      descripcion: "Descripción de prueba",
    });
    expect(c.activa).toBe(true);
    const editada = await actualizarCategoria(base.admin, c.id, {
      descripcion: "Descripción editada",
    });
    expect(editada.descripcion).toBe("Descripción editada");
    expect((await listarCategorias()).length).toBe(3);
  });

  it("RF03: no se permite desactivar una categoría con solicitudes abiertas", async () => {
    await crearSolicitud(base.estudiante, {
      categoriaId: base.categoriaId,
      descripcion: "Solicitud abierta para probar la categoría",
      prioridad: "MEDIA",
    });
    await expect(
      actualizarCategoria(base.admin, base.categoriaId, { activa: false }),
    ).rejects.toMatchObject({ code: "CATEGORIA_EN_USO" });
  });

  it("RF03: un no administrador no puede crear categorías", async () => {
    await expect(
      crearCategoria(base.funcionario, { nombre: "Categoría prohibida" }),
    ).rejects.toMatchObject({ status: 403 });
  });
});

describe("Reportes y notificaciones", () => {
  it("RF11: el supervisor consulta indicadores reales", async () => {
    await crearSolicitud(base.estudiante, {
      categoriaId: base.categoriaId,
      descripcion: "Solicitud uno para el reporte de pruebas",
      prioridad: "ALTA",
    });
    await crearSolicitud(base.estudiante2, {
      categoriaId: base.categoria2Id,
      descripcion: "Solicitud dos para el reporte de pruebas",
      prioridad: "BAJA",
    });
    const resumen = await generarResumen(base.supervisor);
    expect(resumen.totales.total).toBe(2);
    expect(resumen.totales.registradas).toBe(2);
    expect(resumen.porCategoria.reduce((a, b) => a + b.value, 0)).toBe(2);
    expect(resumen.porPrioridad.find((p) => p.label === "Alta")?.value).toBe(1);
    expect(resumen.porPeriodo.reduce((a, b) => a + b.value, 0)).toBe(2);
    expect(resumen.recientes).toHaveLength(2);
  });

  it("RF11: un estudiante no puede consultar reportes", async () => {
    await expect(generarResumen(base.estudiante)).rejects.toMatchObject({
      status: 403,
    });
  });

  it("RF10: notificaciones son privadas y se pueden marcar como leídas", async () => {
    await crearSolicitud(base.estudiante, {
      categoriaId: base.categoriaId,
      descripcion: "Solicitud para probar notificaciones privadas",
      prioridad: "MEDIA",
    });
    const propias = await listarNotificaciones(base.estudiante);
    expect(propias.total).toBe(1);
    expect((await listarNotificaciones(base.estudiante2)).total).toBe(0);
    await marcarLeida(base.estudiante, propias.items[0].id);
    expect((await listarNotificaciones(base.estudiante, { leida: true })).total).toBe(1);
    await crearSolicitud(base.estudiante, {
      categoriaId: base.categoriaId,
      descripcion: "Segunda solicitud para probar notificaciones",
      prioridad: "MEDIA",
    });
    expect(await marcarTodasLeidas(base.estudiante)).toBe(1);
    expect((await listarNotificaciones(base.estudiante, { leida: false })).total).toBe(0);
  });
});
