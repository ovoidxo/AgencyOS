"use client";

import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type ThemeMode = "light" | "dark" | "system";

const options: Array<{
  value: ThemeMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  { value: "light", label: "Light", description: "Crisp default workspace", icon: Sun },
  { value: "dark", label: "Dark", description: "Low-light review mode", icon: Moon },
  { value: "system", label: "System", description: "Follow this device", icon: Laptop }
];

function applyTheme(mode: ThemeMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldUseDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", shouldUseDark);
  document.documentElement.dataset.theme = mode;
}

export function ThemeModeControl() {
  const [mode, setMode] = useState<ThemeMode>("light");

  useEffect(() => {
    const saved = localStorage.getItem("agencyos-theme");
    const nextMode = saved === "light" || saved === "dark" || saved === "system" ? saved : "light";
    setMode(nextMode);
    applyTheme(nextMode);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (localStorage.getItem("agencyos-theme") === "system") {
        applyTheme("system");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  function chooseTheme(nextMode: ThemeMode) {
    localStorage.setItem("agencyos-theme", nextMode);
    setMode(nextMode);
    applyTheme(nextMode);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {options.map((option) => {
        const Icon = option.icon;
        const selected = mode === option.value;

        return (
          <button
            aria-pressed={selected}
            className={cn(
              "group flex min-h-28 flex-col rounded-lg border p-4 text-left shadow-sm transition focus:outline-none focus:ring-2 focus:ring-mint-300/70",
              selected
                ? "border-ink-950 bg-ink-950 text-white dark:border-paper-50 dark:bg-paper-50 dark:text-ink-950"
                : "border-black/10 bg-white/76 text-ink-900 hover:bg-white dark:border-white/10 dark:bg-white/[0.045] dark:text-paper-50 dark:hover:bg-white/[0.08]"
            )}
            key={option.value}
            onClick={() => chooseTheme(option.value)}
            type="button"
          >
            <span className="flex items-center justify-between gap-3">
              <Icon className="size-4" aria-hidden />
              {selected ? <Check className="size-4" aria-hidden /> : null}
            </span>
            <span className="mt-4 text-sm font-semibold">{option.label}</span>
            <span className={cn("mt-1 text-xs", selected ? "opacity-75" : "text-ink-700/55 dark:text-white/42")}>
              {option.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
