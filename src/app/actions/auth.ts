"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfigIssue } from "@/lib/supabase/env";
import { validatePassword } from "@/lib/password";

function authConfigError() {
  return getSupabaseConfigIssue() ?? "Unable to reach Supabase. Check your project URL and anon key.";
}

function isDuplicateEmailError(message: string) {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("already registered") ||
    normalized.includes("already been registered") ||
    normalized.includes("already exists") ||
    normalized.includes("email already") ||
    normalized.includes("user already")
  );
}

function normalizeSignupError(message: string) {
  if (isDuplicateEmailError(message)) {
    return "This email is already registered. Please sign in instead.";
  }

  return message;
}

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();

  if (!supabase) redirect(`/login?error=${encodeURIComponent(authConfigError())}`);

  const { error } = await supabase.auth.signInWithPassword({ email, password }).catch(() => ({
    data: { user: null, session: null },
    error: { message: authConfigError() }
  }));
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const companyName = String(formData.get("company_name") ?? "").trim();
  const supabase = await createClient();
  const passwordCheck = validatePassword(password);

  if (!email || !fullName || !companyName) {
    redirect(`/signup?error=${encodeURIComponent("Name, agency, and email are required.")}`);
  }

  if (!passwordCheck.valid) {
    redirect(`/signup?error=${encodeURIComponent(passwordCheck.message ?? "Password does not meet the requirements.")}`);
  }

  if (!supabase) redirect(`/signup?error=${encodeURIComponent(authConfigError())}`);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        company_name: companyName
      }
    }
  }).catch(() => ({
    data: { user: null, session: null },
    error: { message: authConfigError() }
  }));

  if (error) {
    const message = normalizeSignupError(error.message);
    redirect(`/signup?error=${encodeURIComponent(message)}${isDuplicateEmailError(message) ? "&signin=1" : ""}`);
  }

  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    redirect(`/signup?error=${encodeURIComponent("This email is already registered. Please sign in instead.")}&signin=1`);
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  redirect(`/login?message=${encodeURIComponent("Account created. Check your email if confirmation is enabled, then sign in.")}`);
}

export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const supabase = await createClient();

  if (!email) redirect(`/forgot-password?error=${encodeURIComponent("Enter the email for your AgencyOS account.")}`);
  if (!supabase) redirect(`/forgot-password?error=${encodeURIComponent(authConfigError())}`);

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl()}/auth/callback?next=/reset-password`
  }).catch(() => ({
    data: {},
    error: { message: authConfigError() }
  }));

  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent(`Unable to send reset email: ${error.message}`)}`);
  }

  redirect(`/login?message=${encodeURIComponent("Password reset email sent. Check your inbox for the secure link.")}`);
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const passwordCheck = validatePassword(password);
  const supabase = await createClient();

  if (!passwordCheck.valid) {
    redirect(`/reset-password?error=${encodeURIComponent(passwordCheck.message ?? "Password does not meet the requirements.")}`);
  }

  if (!supabase) redirect(`/reset-password?error=${encodeURIComponent(authConfigError())}`);

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    redirect(`/forgot-password?error=${encodeURIComponent("Open the latest password reset link from your email before setting a new password.")}`);
  }

  const { error } = await supabase.auth.updateUser({ password }).catch(() => ({
    data: { user: null },
    error: { message: authConfigError() }
  }));
  if (error) redirect(`/reset-password?error=${encodeURIComponent(`Unable to update password: ${error.message}`)}`);

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect(`/login?message=${encodeURIComponent("Password updated. Sign in with your new password.")}`);
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
