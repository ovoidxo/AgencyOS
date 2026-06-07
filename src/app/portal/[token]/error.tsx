"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Panel } from "@/components/ui/panel";

export default function PortalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper-50 px-5 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <Panel className="max-w-lg p-7">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-coral-500/12 text-coral-500">
            <AlertTriangle className="size-5" aria-hidden />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Portal could not load</h1>
            <p className="mt-2 text-sm leading-6 text-ink-700/70 dark:text-white/55">
              {error.message || "The agency portal link could not be loaded. Ask your agency for a fresh link."}
            </p>
            <Link className="mt-5 inline-flex text-sm font-medium underline" href="/login">Agency sign in</Link>
          </div>
        </div>
      </Panel>
    </main>
  );
}
