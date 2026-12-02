import { Dashboard } from "@/modules/admin/views";

export default async function Page({ searchParams }: PageProps<"/admin">) {
  return <Dashboard page={(await searchParams).page} />;
}
