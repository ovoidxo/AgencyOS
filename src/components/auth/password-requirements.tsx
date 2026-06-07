"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useMemo, useState } from "react";
import { Input, Label } from "@/components/ui/field";
import { passwordRequirementResults } from "@/lib/password";
import { cn } from "@/lib/utils";

export function PasswordFieldWithRequirements({
  id = "password",
  name = "password",
  label = "Password",
  autoComplete,
  placeholder = "Minimum 8 characters"
}: {
  id?: string;
  name?: string;
  label?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [password, setPassword] = useState("");
  const results = useMemo(() => passwordRequirementResults(password), [password]);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        autoComplete={autoComplete}
        id={id}
        minLength={8}
        name={name}
        onChange={(event) => setPassword(event.target.value)}
        placeholder={placeholder}
        required
        type="password"
        value={password}
      />
      <div className="grid gap-2 rounded-lg border border-black/10 bg-white/70 p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.045] sm:grid-cols-2">
        {results.map((requirement) => {
          const Icon = requirement.met ? CheckCircle2 : Circle;

          return (
            <div
              className={cn(
                "flex items-center gap-2 text-xs transition",
                requirement.met
                  ? "font-medium text-mint-600 dark:text-mint-300"
                  : "text-ink-700/55 dark:text-white/40"
              )}
              key={requirement.id}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span>{requirement.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
