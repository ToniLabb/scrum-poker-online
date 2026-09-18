"use client";

import { FormEvent, useState } from "react";
import { BarChart3, LogOut, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RoomState } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function TicketPanel({
  story,
  canFacilitate,
  busy,
  onAdd,
  onFreeVote,
  onLeave,
}: {
  story: RoomState["story"];
  canFacilitate: boolean;
  busy: boolean;
  onAdd: (title: string) => Promise<boolean>;
  onFreeVote: () => Promise<unknown>;
  onLeave: () => Promise<void>;
}) {
  const t = useTranslations("Room");
  const [title, setTitle] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    if (await onAdd(title.trim())) setTitle("");
  }

  return (
    <aside>
      <Card className="p-4">
        <h2 className="flex items-center gap-2 font-semibold">
          <BarChart3 className="size-4 text-indigo-400" /> {t("optionalTicket")}
        </h2>
        <p className="mt-2 text-xs leading-5 text-slate-500">{t("optionalTicketBody")}</p>
        {story && (
          <div className="mt-4 rounded-xl border border-indigo-400/20 bg-indigo-400/8 p-3">
            <Badge className="border-indigo-400/30 text-indigo-200">{t("active")}</Badge>
            <p className="mt-2 text-sm leading-6 font-medium">{story.title}</p>
          </div>
        )}
        {canFacilitate && (
          <form className="mt-4 space-y-2" onSubmit={submit}>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t("ticketPlaceholder")}
              maxLength={180}
            />
            <Button className="w-full" variant="secondary" disabled={busy}>
              <Plus className="size-4" /> {t("useTicket")}
            </Button>
          </form>
        )}
        {canFacilitate && story && (
          <Button className="mt-2 w-full" variant="ghost" onClick={() => void onFreeVote()}>
            {t("backFree")}
          </Button>
        )}
      </Card>
      <Button className="mt-3 w-full text-slate-500" variant="ghost" onClick={() => void onLeave()}>
        <LogOut className="size-4" /> {t("leave")}
      </Button>
    </aside>
  );
}
