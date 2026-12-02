import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
const storageOrigin = endpoint ? new URL(endpoint) : null;
const localStorage =
  storageOrigin?.origin === "http://127.0.0.1:54321" ||
  storageOrigin?.origin === "http://localhost:54321";

const config: NextConfig = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  images: {
    remotePatterns: storageOrigin
      ? [new URL("/storage/v1/object/public/product-images/**", storageOrigin)]
      : [],
    maximumRedirects: 0,
    dangerouslyAllowLocalIP: localStorage,
  },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default config;
