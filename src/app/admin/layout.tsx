import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="header">
        <div className="shell bar">
          <Link href="/admin" className="brand">
            Quản trị
          </Link>
          <Link href="/">Xem website</Link>
        </div>
      </header>
      <main className="shell">{children}</main>
    </>
  );
}
