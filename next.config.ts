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
  // Design assets have content-hash names, so browsers may keep them for a
  // year. Give a replaced image a new file name instead of overwriting it.
  async headers() {
    return [
      {
        source: "/tulip/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default config;
