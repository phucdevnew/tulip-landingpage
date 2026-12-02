import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getSite } from "@/modules/catalog/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSite();
  return { title: { default: brand, template: `%s | ${brand}` } };
}

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { brand } = await getSite();
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <header className="header">
        <div className="shell bar">
          <Link className="brand" href="/">
            {brand}
          </Link>
          <nav aria-label="Điều hướng chính">
            <Link href="/products">Sản phẩm</Link>
          </nav>
        </div>
      </header>
      <main id="main" className="shell">
        {children}
      </main>
      <footer className="footer">
        <div className="shell bar">
          <Link className="brand" href="/">
            {brand}
          </Link>
          <Link href="/products">Danh mục sản phẩm</Link>
        </div>
      </footer>
    </>
  );
}
