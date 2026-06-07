"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PROJECT_STATUSES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { ProjectStatus } from "@/lib/types";

export async function updateProfileSettings(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/settings?message=Demo mode settings are read-only.");

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) redirect(`/settings?error=${encodeURIComponent(userError.message)}`);
  if (!user) redirect("/login");

  const fullName = String(formData.get("full_name") ?? "").trim();
  const companyName = String(formData.get("company_name") ?? "").trim();
  const defaultProjectStatus = String(formData.get("default_project_status") ?? "Draft") as ProjectStatus;
  const defaultPortalMessage =
    String(formData.get("default_portal_message") ?? "").trim() ||
    "Please review the latest designs and leave feedback.";

  if (!fullName || !companyName) {
    redirect(`/settings?error=${encodeURIComponent("Name and agency name are required.")}`);
  }

  if (!PROJECT_STATUSES.includes(defaultProjectStatus)) {
    redirect(`/settings?error=${encodeURIComponent("Choose a valid default project status.")}`);
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName,
    company_name: companyName,
    role: "agency_admin",
    default_project_status: defaultProjectStatus,
    default_portal_message: defaultPortalMessage,
    notify_client_comments: formData.get("notify_client_comments") === "on",
    notify_approval_updates: formData.get("notify_approval_updates") === "on",
    notify_revision_requests: formData.get("notify_revision_requests") === "on",
    compact_ui: formData.get("compact_ui") === "on",
    auto_open_portal_links: formData.get("auto_open_portal_links") === "on"
  });

  if (error) {
    redirect(`/settings?error=${encodeURIComponent(`Unable to save profile: ${error.message}`)}`);
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      company_name: companyName
    }
  });

  if (metadataError) {
    redirect(`/settings?error=${encodeURIComponent(`Profile saved, but auth metadata could not be updated: ${metadataError.message}`)}`);
  }

  revalidatePath("/", "layout");
  revalidatePath("/settings");
  redirect("/settings?message=Settings saved.");
}
