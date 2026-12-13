import { siteUrl } from "@/lib/site-url";
import type { SiteContent } from "@/lib/supabase/database";

/** Search phrases Tulip wants to rank for (Vietnamese and English). */
export const KEYWORDS = [
  "sách vải",
  "sách vải cho bé",
  "quiet book",
  "busy book",
  "dollhouse quiet book",
  "sách vải nhà búp bê",
  "sách vải công chúa",
  "sách vải thời trang",
  "thay đồ búp bê",
  "đồ chơi cho bé",
  "đồ chơi giáo dục",
  "đồ chơi thông minh",
  "mẹ và bé",
  "sách vải handmade",
];

export const SEO_TAGLINE = "Sách vải quiet book, busy book handmade cho bé";

// Kept under ~155 characters so search results show it whole.
export const SEO_DESCRIPTION =
  "Sách vải handmade cho bé: quiet book, busy book, nhà búp bê, công chúa, thời trang thay đồ búp bê. Đồ chơi giáo dục an toàn, khơi nguồn sáng tạo.";

/** Link preview image for pages without one of their own (1200×630). */
export const OG_IMAGE = {
  url: "/tulip/tulip-social-share.jpg",
  width: 1200,
  height: 630,
  alt: `Tulip Store – ${SEO_TAGLINE}`,
};

/**
 * Open Graph fields every public page shares. A page's own `openGraph`
 * replaces the layout's entirely, so pages spread these in rather than rely
 * on inheriting them.
 */
export function openGraphDefaults(brand: string) {
  return {
    siteName: brand,
    locale: "vi_VN",
    type: "website" as const,
    images: [OG_IMAGE],
  };
}

export function absoluteUrl(path: string) {
  const base = siteUrl();
  return base ? new URL(path, base).href : undefined;
}

/** Serialises JSON-LD safely for an inline <script>. */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbs(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organization(site: SiteContent) {
  const email = site.contact_email?.trim();
  const phone = site.contact_phone?.trim();
  const address = site.contact_address?.trim();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.brand,
    description: SEO_DESCRIPTION,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/tulip/tulip-logo.webp"),
    email: email || undefined,
    telephone: phone || undefined,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
          addressCountry: "VN",
        }
      : undefined,
  };
}

export function website(site: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.brand,
    url: absoluteUrl("/"),
    inLanguage: "vi-VN",
    potentialAction: absoluteUrl("/")
      ? {
          "@type": "SearchAction",
          target: `${absoluteUrl("/products")}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        }
      : undefined,
  };
}
