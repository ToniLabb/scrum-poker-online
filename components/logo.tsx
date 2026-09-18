import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 font-bold tracking-tight", className)}>
      <Image
        alt=""
        className="size-10 rounded-xl shadow-lg shadow-indigo-500/20"
        height={40}
        priority
        src="/brand/scrum-poker-indigo-192.png"
        width={40}
      />
      <span>
        Scrum<span className="text-[var(--accent-strong)]">Poker</span>
      </span>
    </div>
  );
}
