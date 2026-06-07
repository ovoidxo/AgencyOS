"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function AdminError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Panel className="mx-auto max-w-2xl p-8">
      <div className="flex items-start gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-coral-500/12 text-coral-500">
          <AlertTriangle className="size-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-ink-950 dark:text-paper-50">AgencyOS could not load this page</h2>
          <p className="mt-2 text-sm leading-6 text-ink-700/70 dark:text-white/55">
            {error.message || "A Supabase request failed. Check your environment variables and database schema."}
          </p>
          <Button className="mt-5" onClick={reset} variant="secondary">
            <RefreshCw className="size-4" aria-hidden />
            Try again
          </Button>
        </div>
      </div>
    </Panel>
  );
}
