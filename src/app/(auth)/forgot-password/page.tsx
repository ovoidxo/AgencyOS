import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { requestPasswordReset } from "@/app/actions/auth";
import { Input, Label } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";

export default async function ForgotPasswordPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="min-h-screen bg-paper-50 px-5 py-8 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center">
        <Panel className="w-full p-6 sm:p-8">
          <Link href="/login" className="mb-8 inline-flex items-center gap-2 text-sm text-ink-700/65 hover:text-ink-950 dark:text-white/45 dark:hover:text-white">
            <ArrowLeft className="size-4" aria-hidden />
            Back to sign in
          </Link>
          <form action={requestPasswordReset} className="space-y-5">
            <div>
              <h1 className="text-2xl font-semibold text-ink-950 dark:text-paper-50">Reset your password</h1>
              <p className="mt-2 text-sm leading-6 text-ink-700/65 dark:text-white/45">
                Enter your admin email and AgencyOS will send a secure password recovery link.
              </p>
            </div>

            {query?.error ? (
              <p className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input autoComplete="email" id="email" name="email" placeholder="admin@studio.com" required type="email" />
            </div>

            <SubmitButton className="w-full" pendingLabel="Sending reset link...">
              <Mail className="size-4" aria-hidden />
              Send reset link
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </main>
  );
}
