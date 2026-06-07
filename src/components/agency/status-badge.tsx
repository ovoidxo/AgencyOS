import { STATUS_META } from "@/lib/constants";
import type { ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "bg-black/[0.06] text-ink-700 dark:bg-white/[0.08] dark:text-white/70",
  blue: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  orange: "bg-coral-500/12 text-coral-500 dark:text-coral-400",
  green: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  mint: "bg-mint-500/12 text-mint-500 dark:text-mint-300",
  purple: "bg-iris-500/12 text-iris-500 dark:text-iris-400"
};

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium",
        toneClasses[meta.tone],
        className
      )}
    >
      {meta.label}
    </span>
  );
}
