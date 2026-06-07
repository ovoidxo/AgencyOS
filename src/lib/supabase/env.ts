function cleanEnv(value?: string) {
  return value?.trim() ?? "";
}

export function looksPlaceholder(value?: string) {
  const normalized = cleanEnv(value).toLowerCase();

  return (
    !normalized ||
    normalized.includes("placeholder") ||
    normalized.includes("your-project") ||
    normalized.includes("your-anon-key") ||
    normalized.includes("your-service") ||
    normalized.includes("your_project") ||
    normalized.includes("your_anon") ||
    normalized.includes("your_service") ||
    normalized.startsWith("your-") ||
    normalized.startsWith("your_")
  );
}

export function hasSupabaseEnv() {
  return getSupabaseConfigIssue() === null;
}

export function getSupabaseConfigIssue() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey) {
    return "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add real values from Supabase Project Settings -> API.";
  }

  if (looksPlaceholder(url) || looksPlaceholder(anonKey)) {
    return "Supabase environment variables are still using placeholder values. Replace them with real values from Supabase Project Settings -> API.";
  }

  try {
    const parsed = new URL(url);
    const isHostedSupabase = parsed.protocol === "https:" && parsed.hostname.endsWith(".supabase.co");
    const isLocalSupabase =
      parsed.protocol === "http:" &&
      ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);

    if (!isHostedSupabase && !isLocalSupabase) {
      return "NEXT_PUBLIC_SUPABASE_URL must look like https://your-project-ref.supabase.co or http://127.0.0.1:54321.";
    }
  } catch {
    return "NEXT_PUBLIC_SUPABASE_URL is not a valid URL.";
  }

  return null;
}

export function getSupabaseEnv() {
  const issue = getSupabaseConfigIssue();
  if (issue) {
    throw new Error(issue);
  }

  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  return { url, anonKey };
}
