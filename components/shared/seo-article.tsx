import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { FaqSection } from "@/components/shared/faq-section";
import { CtaSection } from "@/components/shared/cta-section";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { PublicPathname } from "@/lib/seo";

export type SeoSection = {
  title: string;
  body: string;
  bullets?: string[];
};

export type SeoRelatedLink = {
  href: PublicPathname;
  label: string;
  description: string;
};

export function SeoArticle({
  eyebrow,
  title,
  intro,
  ctaLabel,
  ctaHref = "/#crear-sala",
  sections,
  faqEyebrow,
  faqTitle,
  faqs,
  relatedTitle,
  relatedLinks,
  finalCtaTitle,
  finalCtaBody,
  finalCtaLabel,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  ctaLabel: string;
  ctaHref?: string;
  sections: SeoSection[];
  faqEyebrow: string;
  faqTitle: string;
  faqs: Array<{ question: string; answer: string }>;
  relatedTitle: string;
  relatedLinks: SeoRelatedLink[];
  finalCtaTitle: string;
  finalCtaBody: string;
  finalCtaLabel: string;
}) {
  return (
    <main className="noise min-h-screen">
      <div className="border-b border-[var(--border)]">
        <SiteHeader />
      </div>

      <section className="mx-auto max-w-7xl px-6 pt-14 pb-12 lg:px-10 lg:pt-20">
        <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-[-.04em] sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">{intro}</p>
        <Button asChild className="mt-8" size="lg">
          <a href={ctaHref}>
            {ctaLabel} <ArrowRight className="size-4" />
          </a>
        </Button>
      </section>

      <article className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-12">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{section.title}</h2>
                <p className="mt-4 max-w-3xl leading-8 whitespace-pre-line text-[var(--muted)]">
                  {section.body}
                </p>
                {section.bullets && section.bullets.length > 0 ? (
                  <ul className="mt-5 max-w-3xl space-y-3 text-[var(--muted)]">
                    {section.bullets.map((bullet) => (
                      <li className="flex gap-3 leading-7" key={bullet}>
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent-strong)]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <aside className="lg:sticky lg:top-8 lg:self-start">
            <div className="surface-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
              <p className="text-sm font-bold tracking-[.14em] text-[var(--accent-strong)] uppercase">
                {relatedTitle}
              </p>
              <nav className="mt-4 space-y-4">
                {relatedLinks.map((item) => (
                  <Link
                    className="surface-card block rounded-xl border border-[var(--border)] bg-[var(--subtle)] p-4 transition hover:border-[var(--accent-border)]"
                    href={item.href}
                    key={item.href}
                  >
                    <span className="font-semibold text-[var(--foreground)]">{item.label}</span>
                    <span className="mt-1 block text-sm leading-6 text-[var(--muted)]">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </article>

      <FaqSection eyebrow={faqEyebrow} title={faqTitle} items={faqs} />
      <CtaSection title={finalCtaTitle} body={finalCtaBody} label={finalCtaLabel} href={ctaHref} />

      <SiteFooter />
    </main>
  );
}
