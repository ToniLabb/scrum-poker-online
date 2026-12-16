"use client";
import { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { EstimationHistoryEntry } from "@/lib/types";
import { Card } from "@/components/ui/card";
export function EstimationHistory({ entries }: { entries: EstimationHistoryEntry[] }) {
  const t = useTranslations("Room");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <Card className="mt-3 overflow-hidden">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 p-4 text-left font-semibold"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2">
          <History className="size-4 text-indigo-400" />
          {t("history")}
        </span>
        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="max-h-80 space-y-2 overflow-y-auto border-t border-[var(--border)] p-3">
          {!entries.length ? (
            <p className="p-2 text-sm text-[var(--muted)]">{t("historyEmpty")}</p>
          ) : (
            entries.map((entry) => (
              <article key={entry.id} className="rounded-xl bg-[var(--subtle)] p-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold">{entry.ticketTitle || t("untitledEstimate")}</p>
                  <strong className="text-indigo-400">{entry.finalEstimate || "—"}</strong>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {t("historyMeta", {
                    count: entry.voterCount,
                    date: new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(
                      new Date(entry.createdAt),
                    ),
                  })}
                </p>
              </article>
            ))
          )}
        </div>
      )}
    </Card>
  );
}
