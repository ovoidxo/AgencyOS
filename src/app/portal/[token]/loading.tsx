import { Panel } from "@/components/ui/panel";

export default function PortalLoading() {
  return (
    <main className="min-h-screen bg-paper-50 px-5 py-8 dark:bg-ink-950">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-md bg-black/10 dark:bg-white/10" />
        <Panel className="h-[520px] animate-pulse" />
      </div>
    </main>
  );
}
