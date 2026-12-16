import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "surface-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
