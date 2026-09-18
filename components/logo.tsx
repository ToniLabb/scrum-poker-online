import { Spade } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 font-bold tracking-tight", className)}>
      <span className="relative grid size-10 place-items-center rounded-[11px] border border-emerald-200/60 bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-400/20">
        <span className="absolute top-0.5 left-1.5 text-[11px] leading-none font-black">A</span>
        <Spade className="mt-1 size-5 fill-current" />
      </span>
      <span>
        Reveal<span className="text-emerald-400">Ace</span>
      </span>
    </div>
  );
}
