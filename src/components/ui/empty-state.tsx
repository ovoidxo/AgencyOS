import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-dashed border-black/15 p-8 text-center dark:border-white/15", className)}>
      <h3 className="text-sm font-semibold text-ink-950 dark:text-paper-50">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-700/60 dark:text-white/45">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
