import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getSite } from "@/modules/catalog/queries";
import { BrandMark } from "@/modules/site/brand";
import { fontVariables } from "@/modules/site/fonts";
import { SiteFooter } from "@/modules/site/footer";
import { KEYWORDS, SEO_DESCRIPTION, SEO_TAGLINE } from "@/modules/site/seo";
import { SiteNav } from "@/modules/site/site-nav";
import "./tulip.css";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSite();
  return {
    title: { default: `${brand} – ${SEO_TAGLINE}`, template: `%s | ${brand}` },
    description: SEO_DESCRIPTION,
    keywords: KEYWORDS,
    applicationName: brand,
    openGraph: { siteName: brand, locale: "vi_VN", type: "website" },
  };
}

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const site = await getSite();
  return (
    <div className={`tl ${fontVariables}`}>
      <a className="tl-skip" href="#main">
        Đến nội dung chính
      </a>
      <header className="tl-header">
        <Link
          href="/"
          className="tl-home"
          aria-label={`${site.brand} – Trang chủ`}
        >
          <BrandMark brand={site.brand} />
        </Link>
        <SiteNav />
      </header>
      <main id="main">{children}</main>
      <SiteFooter site={site} />
    </div>
  );
}
