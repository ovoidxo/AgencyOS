"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationRead(formData: FormData) {
  const notificationId = String(formData.get("notification_id") ?? "");
  const supabase = await createClient();
  if (!supabase) redirect("/notifications");

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) redirect(`/notifications?error=${encodeURIComponent(userError.message)}`);
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("agency_id", user.id);

  if (error) redirect(`/notifications?error=${encodeURIComponent(`Unable to mark read: ${error.message}`)}`);

  revalidatePath("/notifications");
  redirect("/notifications");
}

export async function markNotificationUnread(formData: FormData) {
  const notificationId = String(formData.get("notification_id") ?? "");
  const supabase = await createClient();
  if (!supabase) redirect("/notifications");

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) redirect(`/notifications?error=${encodeURIComponent(userError.message)}`);
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: false })
    .eq("id", notificationId)
    .eq("agency_id", user.id);

  if (error) redirect(`/notifications?error=${encodeURIComponent(`Unable to mark unread: ${error.message}`)}`);

  revalidatePath("/notifications");
  redirect("/notifications");
}

export async function markAllNotificationsRead() {
  const supabase = await createClient();
  if (!supabase) redirect("/notifications");

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) redirect(`/notifications?error=${encodeURIComponent(userError.message)}`);
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("agency_id", user.id)
    .eq("is_read", false);

  if (error) redirect(`/notifications?error=${encodeURIComponent(`Unable to mark notifications read: ${error.message}`)}`);

  revalidatePath("/notifications");
  redirect("/notifications");
}
