import type { ReactNode } from "react";
import { requireAdmin } from "@/modules/admin/auth";
import { AdminShell } from "@/modules/admin/shell";

export default async function ProtectedLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  await requireAdmin();
  return (
    <AdminShell>
      {children}
      {modal}
    </AdminShell>
  );
}
