import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const GTM_ID = "GTM-MMBR9L4X";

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
      <head>
        <script
          async
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        />
        <script>
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </script>
      </head>
      <body>{children}</body>
    </html>
  );
}
