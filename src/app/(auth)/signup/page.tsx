import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { signUp } from "@/app/actions/auth";
import { PasswordFieldWithRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";

export default async function SignupPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string; signin?: string }>;
}) {
  const query = await searchParams;
  const showSignInLink = query?.signin === "1" || query?.error?.startsWith("This email is already registered");

  return (
    <main className="min-h-screen bg-paper-50 px-5 py-8 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center">
        <Panel className="w-full p-6 sm:p-8">
          <Link href="/dashboard" className="mb-8 inline-flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink-950 text-sm font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
              AO
            </span>
            <span className="font-semibold">AgencyOS</span>
          </Link>
          <form action={signUp} className="space-y-5">
            <div>
              <h1 className="text-2xl font-semibold text-ink-950 dark:text-paper-50">Create your agency workspace</h1>
              <p className="mt-2 text-sm text-ink-700/65 dark:text-white/45">Set up Supabase Auth and this form will create your admin profile.</p>
            </div>
            {query?.error ? (
              <div className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">
                <p>{query.error}</p>
                {showSignInLink ? (
                  <Link className="mt-1 inline-flex font-medium underline" href="/login">
                    Sign in instead
                  </Link>
                ) : null}
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="full_name">Name</Label>
              <Input id="full_name" name="full_name" placeholder="Alex Morgan" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company_name">Agency</Label>
              <Input id="company_name" name="company_name" placeholder="Northstar Studio" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="admin@studio.com" required />
            </div>
            <PasswordFieldWithRequirements autoComplete="new-password" />
            <Button className="w-full">
              Create account
              <ArrowRight className="size-4" aria-hidden />
            </Button>
            <p className="text-center text-sm text-ink-700/60 dark:text-white/45">
              Already have an account? <Link className="font-medium text-ink-950 underline dark:text-paper-50" href="/login">Sign in</Link>
            </p>
          </form>
        </Panel>
      </div>
    </main>
  );
}
