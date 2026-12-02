import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

export function generateMetadata(): Metadata {
  const url = siteUrl();
  const index = Boolean(
    url && url.protocol === "https:" && process.env.NEXT_PUBLIC_SUPABASE_URL,
  );
  return {
    metadataBase: url,
    robots: { index, follow: index },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
