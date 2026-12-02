import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!url || !key || !email || !password || password.length < 12) {
    throw new Error(
      "Set the seed environment variables and use a password of at least 12 characters.",
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { tulip_seeded_admin: true },
  });

  let user = data.user;
  if (error?.code === "email_exists" || error?.code === "user_already_exists") {
    for (let page = 1; ; page++) {
      const result = await supabase.auth.admin.listUsers({
        page,
        perPage: 100,
      });
      if (result.error) throw new Error("Cannot look up the seed account.");
      user =
        result.data.users.find(
          (account) => account.email?.toLowerCase() === email,
        ) ?? null;
      if (user || !result.data.nextPage || result.data.nextPage <= page) break;
    }
    if (user?.app_metadata.tulip_seeded_admin !== true) {
      throw new Error(
        "This email already belongs to an account outside the seed workflow.",
      );
    }
  } else if (error) {
    throw new Error(
      `Cannot create the seed account (${error.code ?? "Auth error"}).`,
    );
  }

  if (!user) throw new Error("Seed account was not returned.");
  const membership = await supabase
    .from("admins")
    .upsert({ user_id: user.id }, { onConflict: "user_id" });
  if (membership.error)
    throw new Error(
      "Cannot grant admin access. Apply the catalog migration and retry.",
    );
  console.log("Admin account is ready.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Admin seed failed.");
  process.exitCode = 1;
});
