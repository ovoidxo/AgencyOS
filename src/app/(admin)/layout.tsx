import { AdminShell } from "@/components/layout/admin-shell";
import { getCurrentUser } from "@/lib/queries";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (hasSupabaseEnv()) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
  }

  return <AdminShell>{children}</AdminShell>;
}
