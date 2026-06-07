import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-700/55 dark:text-white/35">AgencyOS</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-normal text-ink-950 dark:text-paper-50 sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-700/70 dark:text-white/50">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
