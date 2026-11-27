// Crea los usuarios demo en Supabase Auth con IDs deterministas.
// Requiere secrets/supabase-info.json y secrets/supabase-seed-meta.json (ignorados por Git).
import { readFileSync } from "node:fs";

const info = JSON.parse(readFileSync("secrets/supabase-info.json", "utf8"));
const meta = JSON.parse(readFileSync("secrets/supabase-seed-meta.json", "utf8"));
const key = info.keys.service_role_legacy || info.keys.default_secret;
const url = info.project_url;

let creados = 0;
let existentes = 0;
for (const [email, nombre, apellido, rol, password] of meta.users) {
  const res = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: meta.user_ids[email],
      email,
      password,
      email_confirm: true,
      user_metadata: { nombre, apellido, rol },
    }),
  });
  if (res.ok) creados++;
  else if (res.status === 409 || (await res.text()).includes("already registered")) existentes++;
  else {
    console.error(`Error con ${email}: HTTP ${res.status}`);
    process.exitCode = 1;
  }
}
console.log(`Usuarios Supabase Auth: ${creados} creados, ${existentes} ya existían.`);
