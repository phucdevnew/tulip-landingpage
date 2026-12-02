import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionClient } from "@/lib/supabase/server";

export const adminClient = cache(async () => {
  const db = await sessionClient();
  if (!db) return null;
  const { data: identity } = await db.auth.getClaims();
  if (!identity?.claims.sub) return null;
  const { data: admin, error } = await db
    .from("admins")
    .select("user_id")
    .eq("user_id", identity.claims.sub)
    .maybeSingle();
  if (error) throw new Error("Could not verify admin access.");
  return admin ? db : null;
});

export async function requireAdmin() {
  const db = await adminClient();
  if (!db) redirect("/admin/login");
  return db;
}
