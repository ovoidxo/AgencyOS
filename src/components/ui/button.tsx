import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

const styles = {
  primary:
    "bg-ink-950 text-white shadow-sm hover:bg-ink-800 dark:bg-paper-50 dark:text-ink-950 dark:hover:bg-white",
  secondary:
    "border border-black/10 bg-white/80 text-ink-900 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-paper-50 dark:hover:bg-white/[0.09]",
  ghost:
    "text-ink-700 hover:bg-black/[0.04] dark:text-paper-100 dark:hover:bg-white/[0.07]",
  danger:
    "bg-coral-500 text-white hover:bg-coral-400 dark:bg-coral-500 dark:hover:bg-coral-400"
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-mint-300/70 disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export function LinkButton({
  href,
  children,
  className,
  variant = "primary",
  target,
  rel
}: {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: ButtonProps["variant"];
  target?: string;
  rel?: string;
}) {
  return (
    <Link
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-mint-300/70",
        styles[variant],
        className
      )}
      href={href}
      rel={rel}
      target={target}
    >
      {children}
    </Link>
  );
}
