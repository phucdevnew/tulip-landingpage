"use client";

import { House, LayoutDashboard, Package, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/products", label: "Sản phẩm", icon: Package },
  { href: "/admin/content", label: "Trang chủ", icon: House },
  { href: "/admin/contact", label: "Liên hệ", icon: Phone },
] as const;

/** Section links; the current section stays highlighted on its sub-pages. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Mục quản trị" className="admin-nav">
      <ul>
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin"
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}>
                <Icon aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
