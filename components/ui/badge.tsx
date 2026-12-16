import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "dev-badge inline-flex items-center gap-1.5 border bg-[var(--subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--muted)]",
        className,
      )}
      {...props}
    />
  );
}
