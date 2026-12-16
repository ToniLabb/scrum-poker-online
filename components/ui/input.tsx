import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-400/15",
        className,
      )}
      {...props}
    />
  );
}
