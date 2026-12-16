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
    <header className="relative z-50 border-b border-white/8 bg-[var(--panel)] backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
        <Logo className="shrink-0 text-lg" compactOnMobile />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
          <button
            aria-label={copied ? "Enlace copiado" : `Copiar enlace de la sala ${code}`}
            className="flex size-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 text-sm text-slate-300 hover:bg-white/10 sm:w-auto sm:px-3"
            onClick={() => void copyRoomLink()}
            type="button"
          >
            {copied ? <Check className="size-4 text-cyan-400" /> : <Clipboard className="size-4" />}
            <span className="hidden sm:inline">{code}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
