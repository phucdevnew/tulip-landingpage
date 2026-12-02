import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const url = siteUrl();
  const publicSite =
    url && url.protocol === "https:" && process.env.NEXT_PUBLIC_SUPABASE_URL;
  return publicSite
    ? {
        rules: { userAgent: "*", allow: "/", disallow: "/admin/" },
        sitemap: new URL("/sitemap.xml", url).href,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
