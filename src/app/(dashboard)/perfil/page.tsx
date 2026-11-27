import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { fechaFormato } from "@/lib/utils";

const PERMISOS: Record<string, string[]> = {
  ADMINISTRADOR: ["Gestionar usuarios y roles", "Gestionar categorías", "Registrar solicitudes", "Asignar y reasignar", "Observar y solucionar", "Cambiar estados y reabrir", "Consultar reportes"],
  ESTUDIANTE: ["Registrar solicitudes", "Consultar sus propias solicitudes", "Registrar observaciones en sus solicitudes"],
  FUNCIONARIO: ["Consultar solicitudes asignadas", "Registrar observaciones y soluciones", "Actualizar estados permitidos"],
  SUPERVISOR: ["Consultar todas las solicitudes", "Asignar responsables", "Consultar reportes e indicadores"],
};

export default async function PerfilPage() {
  const user = (await getCurrentUser())!;
  return (
    <div className="grid max-w-3xl gap-5">
      <Card>
        <CardHeader><CardTitle>Información de la cuenta</CardTitle></CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <p><span className="text-slate-500">Nombre:</span> <strong>{user.nombre} {user.apellido}</strong></p>
          <p><span className="text-slate-500">Correo:</span> <strong>{user.email}</strong></p>
          <p><span className="text-slate-500">Rol:</span> <Badge>{user.role}</Badge></p>
          <p><span className="text-slate-500">Estado:</span> <Badge tone="good">Activo</Badge></p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Permisos de su rol</CardTitle></CardHeader>
        <CardContent>
          <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">
            {PERMISOS[user.role].map((p) => <li key={p}>{p}</li>)}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5 text-sm text-slate-500">
          Sesión activa desde {fechaFormato(new Date().toISOString())}. Los permisos se validan en el servidor en cada petición.
        </CardContent>
      </Card>
    </div>
  );
}
