import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { signIn } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";

export default async function LoginPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string; message?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="min-h-screen bg-paper-50 px-5 py-8 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section>
          <Link href="/dashboard" className="inline-flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink-950 text-sm font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
              AO
            </span>
            <span className="font-semibold">AgencyOS</span>
          </Link>
          <h1 className="mt-10 max-w-xl text-4xl font-semibold tracking-normal text-ink-950 dark:text-paper-50 sm:text-5xl">
            Creative approval workflows with less drift.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-ink-700/70 dark:text-white/55">
            Manage clients, upload design work, capture revision notes, and move content from draft to published in one focused workspace.
          </p>
          <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
            {["Draft", "Review", "Approved"].map((item) => (
              <div className="rounded-lg border border-black/10 bg-white/70 p-4 text-sm font-medium dark:border-white/10 dark:bg-white/[0.05]" key={item}>
                {item}
              </div>
            ))}
          </div>
        </section>

        <Panel className="p-6 sm:p-8">
          <form action={signIn} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-ink-950 dark:text-paper-50">Sign in</h2>
              <p className="mt-2 text-sm text-ink-700/65 dark:text-white/45">Use your agency admin account.</p>
            </div>
            {query?.error ? (
              <p className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
            ) : null}
            {query?.message ? (
              <p className="rounded-md bg-mint-500/12 px-3 py-2 text-sm text-mint-500 dark:text-mint-300">{query.message}</p>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="admin@studio.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
              <div className="flex justify-end">
                <Link className="text-xs font-medium text-ink-700/65 underline-offset-4 hover:text-ink-950 hover:underline dark:text-white/50 dark:hover:text-white" href="/forgot-password">
                  Forgot password?
                </Link>
              </div>
            </div>
            <Button className="w-full">
              Sign in
              <ArrowRight className="size-4" aria-hidden />
            </Button>
            <p className="text-center text-sm text-ink-700/60 dark:text-white/45">
              New agency? <Link className="font-medium text-ink-950 underline dark:text-paper-50" href="/signup">Create account</Link>
            </p>
          </form>
        </Panel>
      </div>
    </main>
  );
}
