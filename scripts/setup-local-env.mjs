import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const url = "http://127.0.0.1:54321";
const localhostUrl = "http://localhost:54321";
if (existsSync(".env.local")) {
  const settings = parseEnv(readFileSync(".env.local", "utf8"));
  const existingUrl = settings.NEXT_PUBLIC_SUPABASE_URL;
  if (existingUrl !== url && existingUrl !== localhostUrl) {
    throw new Error(
      "Move the existing non-local .env.local before configuring local Supabase.",
    );
  }
  console.log(
    ".env.local already exists. Your existing configuration was kept.",
  );
} else {
  const status = execFileSync("supabase", ["status", "-o", "env"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
  const values = parseEnv(status);
  if (values.API_URL !== url && values.API_URL !== localhostUrl) {
    throw new Error("Expected a local Supabase API on port 54321.");
  }
  const publishableKey = values.PUBLISHABLE_KEY ?? values.ANON_KEY;
  const secretKey = values.SECRET_KEY ?? values.SERVICE_ROLE_KEY;
  if (!publishableKey || !secretKey) {
    throw new Error(
      "Local publishable and secret keys were not returned by Supabase.",
    );
  }

  const entries = {
    SITE_URL: "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    SUPABASE_SECRET_KEY: secretKey,
    ADMIN_EMAIL: "admin@tulip.test",
    ADMIN_PASSWORD: randomBytes(24).toString("hex"),
  };
  writeFileSync(
    ".env.local",
    `${Object.entries(entries)
      .map(([key, value]) => `${key}=${value}`)
      .join("\n")}\n`,
    { flag: "wx", mode: 0o600 },
  );
  console.log(
    "Created .env.local with local Supabase settings and a generated admin password.",
  );
}
