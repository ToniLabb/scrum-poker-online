"use client";

import { useState } from "react";
import { Check, Clipboard } from "lucide-react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function RoomHeader({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyRoomLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <header className="relative z-50 border-b border-white/8 bg-[#080b17]/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
        <Logo className="text-lg" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
          <button
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 hover:bg-white/10"
            onClick={() => void copyRoomLink()}
            type="button"
          >
            {copied ? <Check className="size-4 text-cyan-400" /> : <Clipboard className="size-4" />} {code}
          </button>
        </div>
      </div>
    </header>
  );
}
