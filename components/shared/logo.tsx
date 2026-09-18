import Image from "next/image";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

export function Logo({
  className,
  compactOnMobile = false,
}: {
  className?: string;
  compactOnMobile?: boolean;
}) {
  return (
    <Link
      aria-label="ScrumPoker — Home"
      className={cn("flex w-fit items-center gap-2.5 font-bold tracking-tight", className)}
      href="/"
    >
      <Image
        alt=""
        className="size-10 rounded-xl shadow-lg shadow-indigo-500/20"
        height={40}
        priority
        src="/brand/scrum-poker-indigo-192.png"
        width={40}
      />
      <span className={cn(compactOnMobile && "hidden sm:inline")}>
        Scrum<span className="text-[var(--accent-strong)]">Poker</span>
      </span>
    </Link>
  );
}
