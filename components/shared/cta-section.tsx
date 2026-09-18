import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaSection({
  title,
  body,
  label,
  href = "/#crear-sala",
  pokerDecor = false,
}: {
  title: string;
  body: string;
  label: string;
  href?: string;
  pokerDecor?: boolean;
}) {
  return (
    <section className="relative isolate mx-auto max-w-5xl overflow-hidden px-6 py-20 text-center lg:py-28">
      {pokerDecor && <span aria-hidden="true" className="cta-card-back" />}
      <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{body}</p>
      <Button asChild className="mt-8" size="lg">
        <a href={href}>
          {label} <ArrowRight className="size-4" />
        </a>
      </Button>
    </section>
  );
}
