import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function Inicio() {
  const user = await getCurrentUser();
  redirect(user ? "/dashboard" : "/login");
}
