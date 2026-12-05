"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Close, Menu, Search } from "./icons";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/products", label: "Sản phẩm" },
  { href: "/about", label: "Câu chuyện của chúng tôi" },
] as const;

function isCurrent(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();
  const links = LINKS.map((link) => ({
    ...link,
    current: isCurrent(pathname, link.href),
  }));
  return (
    <>
      <nav aria-label="Điều hướng chính" className="tl-nav">
        {links.map(({ href, label, current }) => (
          <Link
            key={href}
            href={href}
            className="tl-navlink"
            aria-current={current ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="tl-header-actions">
        {/* Remount on navigation so the menu closes after a link is chosen. */}
        <details key={pathname} className="tl-menu">
          <summary className="tl-round" aria-label="Mở menu">
            <Menu className="tl-menu-open" />
            <Close className="tl-menu-close" />
          </summary>
          <nav aria-label="Menu" className="tl-menu-panel">
            {links.map(({ href, label, current }) => (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </details>
        <Link
          href="/products#tim-kiem"
          className="tl-round"
          aria-label="Tìm sách vải"
        >
          <Search />
        </Link>
      </div>
    </>
  );
}
