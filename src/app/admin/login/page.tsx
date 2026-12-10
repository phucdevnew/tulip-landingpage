import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminClient } from "@/modules/admin/auth";
import { LoginView } from "@/modules/admin/views";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function Page() {
  if (await adminClient()) redirect("/admin");
  return (
    <>
      <header className="header">
        <div className="shell bar">
          <span className="brand">Quản trị</span>
          <Link href="/">Xem website</Link>
        </div>
      </header>
      <main className="shell">
        <LoginView />
      </main>
    </>
  );
}
