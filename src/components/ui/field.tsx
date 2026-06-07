import { cn } from "@/lib/utils";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-xs font-medium uppercase tracking-[0.12em] text-ink-700 dark:text-white/45", className)}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-md border border-black/10 bg-white/90 px-3 text-sm text-ink-900 shadow-sm outline-none transition placeholder:text-ink-700/45 focus:border-mint-500 focus:ring-2 focus:ring-mint-300/30 dark:border-white/10 dark:bg-white/[0.06] dark:text-paper-50 dark:placeholder:text-white/35",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full resize-y rounded-md border border-black/10 bg-white/90 px-3 py-3 text-sm text-ink-900 shadow-sm outline-none transition placeholder:text-ink-700/45 focus:border-mint-500 focus:ring-2 focus:ring-mint-300/30 dark:border-white/10 dark:bg-white/[0.06] dark:text-paper-50 dark:placeholder:text-white/35",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-md border border-black/10 bg-white/90 px-3 text-sm text-ink-900 shadow-sm outline-none transition focus:border-mint-500 focus:ring-2 focus:ring-mint-300/30 dark:border-white/10 dark:bg-white/[0.06] dark:text-paper-50",
        className
      )}
      {...props}
    />
  );
}
