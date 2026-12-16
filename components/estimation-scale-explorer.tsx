"use client";

import { useState } from "react";
import { Coffee } from "lucide-react";
import { ESTIMATION_DECKS, ESTIMATION_METHODS, type EstimationMethod } from "@/lib/estimation-decks";
import { cn } from "@/lib/utils";

const labels: Record<EstimationMethod, string> = {
  fibonacci: "Fibonacci",
  modified_fibonacci: "Modified Fibonacci",
  tshirt: "T-Shirt Sizes",
  powers_of_two: "Powers of 2",
  linear: "Linear 1–10",
};

export function EstimationScaleExplorer({ selectLabel }: { selectLabel: string }) {
  const [method, setMethod] = useState<EstimationMethod>("fibonacci");
  const deck = ESTIMATION_DECKS[method];

  return (
    <section className="surface-card rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 sm:p-8">
      <label className="block text-sm font-bold text-[var(--foreground)]" htmlFor="scale-explorer">
        {selectLabel}
      </label>
      <select
        id="scale-explorer"
        className="mt-3 h-11 w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--subtle)] px-3 text-sm outline-none focus:border-[var(--accent-strong)]"
        value={method}
        onChange={(event) => setMethod(event.target.value as EstimationMethod)}
      >
        {ESTIMATION_METHODS.map((key) => (
          <option value={key} key={key}>
            {labels[key]}
          </option>
        ))}
      </select>
      <div className="mt-6 flex flex-wrap gap-2" aria-live="polite">
        {deck.values.map((value) => (
          <span
            className={cn(
              "grid h-20 min-w-14 place-items-center rounded-xl border px-2 text-lg font-black shadow-sm",
              value === "coffee"
                ? "border-indigo-400 bg-indigo-500 text-white"
                : "border-[var(--border)] bg-[var(--subtle)] text-[var(--foreground)]",
            )}
            key={value}
          >
            {value === "coffee" ? <Coffee className="size-5" aria-label="Coffee" /> : value}
          </span>
        ))}
      </div>
    </section>
  );
}
