"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function clientError(path: string, message: string) {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function createClientRecord(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/clients");

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const payload = {
    agency_id: user.id,
    name: String(formData.get("name") ?? "").trim(),
    contact_name: String(formData.get("contact_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim()
  };

  if (!payload.name || !payload.contact_name || !payload.email) {
    clientError("/clients", "Client, contact, and email are required.");
  }

  if (!isValidEmail(payload.email)) {
    clientError("/clients", "Enter a valid client email address.");
  }

  const { error } = await supabase.from("clients").insert(payload);
  if (error) clientError("/clients", `Unable to create client: ${error.message}`);

  revalidatePath("/clients");
  redirect("/clients");
}

export async function updateClientRecord(formData: FormData) {
  const clientId = String(formData.get("client_id") ?? "");
  const supabase = await createClient();
  if (!supabase) redirect(`/clients/${clientId}`);

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const contactName = String(formData.get("contact_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!name || !contactName || !email) {
    clientError(`/clients/${clientId}`, "Client, contact, and email are required.");
  }

  if (!isValidEmail(email)) {
    clientError(`/clients/${clientId}`, "Enter a valid client email address.");
  }

  const { error } = await supabase
    .from("clients")
    .update({ name, contact_name: contactName, email })
    .eq("id", clientId)
    .eq("agency_id", user.id);

  if (error) clientError(`/clients/${clientId}`, `Unable to update client: ${error.message}`);

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}`);
}

export async function deleteClientRecord(formData: FormData) {
  const clientId = String(formData.get("client_id") ?? "");
  const supabase = await createClient();
  if (!supabase) redirect("/clients");

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .eq("agency_id", user.id);

  if (error) clientError(`/clients/${clientId}`, `Unable to delete client: ${error.message}`);

  revalidatePath("/clients");
  redirect("/clients");
}
