import type { ReactNode } from "react";
import { requireAdmin } from "@/modules/admin/auth";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  return children;
}
