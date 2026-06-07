export class DataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DataError";
  }
}

export function dataError(scope: string, message?: string) {
  const detail = message || "Unknown Supabase error.";
  const normalized = detail.toLowerCase();
  const setupHint =
    normalized.includes("schema cache") ||
    normalized.includes("could not find the table") ||
    normalized.includes("does not exist")
      ? " Run the full supabase/schema.sql file in the Supabase SQL editor, then restart the dev server."
      : "";

  return new DataError(`${scope}: ${detail}${setupHint}`);
}
