import { redirect } from "next/navigation";
import { adminClient } from "@/modules/admin/auth";
import { LoginView } from "@/modules/admin/views";

export default async function Page() {
  if (await adminClient()) redirect("/admin");
  return <LoginView />;
}
