import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
import { updatePassword } from "@/app/actions/auth";
import { PasswordFieldWithRequirements } from "@/components/auth/password-requirements";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";

export default async function ResetPasswordPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="min-h-screen bg-paper-50 px-5 py-8 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center">
        <Panel className="w-full p-6 sm:p-8">
          <Link href="/login" className="mb-8 inline-flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink-950 text-sm font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
              AO
            </span>
            <span className="font-semibold">AgencyOS</span>
          </Link>
          <form action={updatePassword} className="space-y-5">
            <div>
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-ink-950 text-white shadow-sm dark:bg-paper-50 dark:text-ink-950">
                <KeyRound className="size-5" aria-hidden />
              </div>
              <h1 className="text-2xl font-semibold text-ink-950 dark:text-paper-50">Create a new password</h1>
              <p className="mt-2 text-sm leading-6 text-ink-700/65 dark:text-white/45">
                Use a strong password. After saving, you will sign in again with the new password.
              </p>
            </div>

            {query?.error ? (
              <p className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
            ) : null}

            <PasswordFieldWithRequirements autoComplete="new-password" label="New password" />

            <SubmitButton className="w-full" pendingLabel="Updating password...">
              Update password
              <ArrowRight className="size-4" aria-hidden />
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </main>
  );
}
