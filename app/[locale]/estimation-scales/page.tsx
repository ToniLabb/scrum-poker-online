import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { CtaSection } from "@/components/shared/cta-section";
import { FaqSection } from "@/components/shared/faq-section";
import { EstimationScaleExplorer } from "@/components/estimation-scale-explorer";
import { Link, getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";

const copy = {
  en: {
    eyebrow: "Agile estimation guide",
    h1: "Agile Estimation Scales: Fibonacci, T-Shirt Sizes, Powers of 2 & More",
    intro:
      "Compare five practical scales for Story Point estimation and Planning Poker. There is no universal winner: choose the deck that creates useful distinctions for your team.",
    select: "Explore a real PokerScrum deck",
    comparison: "Agile estimation scales compared",
    scale: "Scale",
    values: "Values",
    best: "Best for",
    trait: "Main characteristic",
    whatTitle: "What is an Agile estimation scale?",
    whatBody:
      "An estimation scale is the shared set of labels a team uses to compare backlog items. The labels may be numbers or categories; they are relative reference points, not a conversion table to hours. Scrum itself does not prescribe Story Points, Planning Poker or a particular scale, so the team should choose and calibrate its own approach.",
    chooseTitle: "Which estimation scale should your team use?",
    chooseBody:
      "Start with Fibonacci when you want a familiar default. Use Modified Fibonacci when very large items must remain visible before splitting. Choose T-Shirt Sizes for fast, coarse portfolio or discovery work. Powers of 2 make size differences unmistakable. Linear 1–10 feels intuitive, but adjacent values can invite false precision. Keep one scale long enough to build stable reference stories, and revisit it only when it stops helping the conversation.",
    useTitle: "How to use these scales in PokerScrum",
    useBody:
      "Choose the estimation method before creating the room. Every participant receives the same deck. Votes stay private until reveal; then discuss the highest and lowest estimates, clarify assumptions and vote again if new information changes anyone’s view. The question-mark and coffee cards remain available for uncertainty and pauses.",
    faqTitle: "Questions about estimation scales",
    faqEyebrow: "Estimation scales FAQ",
    ctaTitle: "Try the scale with your team",
    ctaBody: "Create a free room, choose a deck and turn the next estimate into a useful conversation.",
    cta: "Create a free Scrum Poker room",
    related: "Continue learning",
  },
  es: {
    eyebrow: "Guía de estimación ágil",
    h1: "Escalas de estimación Agile: Fibonacci, tallas de camiseta, potencias de 2 y más",
    intro:
      "Compara cinco escalas prácticas para estimar Story Points y jugar a Planning Poker. No existe una ganadora universal: elige el deck que genere distinciones útiles para tu equipo.",
    select: "Explora un deck real de PokerScrum",
    comparison: "Comparativa de escalas de estimación Agile",
    scale: "Escala",
    values: "Valores",
    best: "Ideal para",
    trait: "Característica principal",
    whatTitle: "¿Qué es una escala de estimación Agile?",
    whatBody:
      "Una escala de estimación es el conjunto compartido de etiquetas con el que un equipo compara elementos del backlog. Pueden ser números o categorías: son referencias relativas, no una tabla de conversión a horas. Scrum no prescribe Story Points, Planning Poker ni una escala concreta, por lo que cada equipo debe elegir y calibrar su enfoque.",
    chooseTitle: "¿Qué escala debería usar tu equipo?",
    chooseBody:
      "Empieza con Fibonacci si quieres una opción conocida. Usa Fibonacci modificado si necesitas visualizar elementos muy grandes antes de dividirlos. Elige tallas de camiseta para trabajo rápido y aproximado de portfolio o discovery. Las potencias de 2 hacen inequívocas las diferencias de tamaño. La escala lineal 1–10 resulta intuitiva, pero sus valores adyacentes pueden crear falsa precisión. Mantén la escala el tiempo suficiente para crear historias de referencia estables.",
    useTitle: "Cómo usar estas escalas en PokerScrum",
    useBody:
      "Elige el método antes de crear la sala. Todos los participantes reciben el mismo deck. Los votos permanecen ocultos hasta el reveal; después, compara las estimaciones más alta y más baja, aclara supuestos y vuelve a votar si aparece información nueva. Las cartas de interrogación y café siguen disponibles.",
    faqTitle: "Preguntas sobre escalas de estimación",
    faqEyebrow: "FAQ de escalas",
    ctaTitle: "Prueba la escala con tu equipo",
    ctaBody:
      "Crea una sala gratuita, elige un deck y convierte la próxima estimación en una conversación útil.",
    cta: "Crear una sala de Scrum Poker",
    related: "Sigue aprendiendo",
  },
} as const;

const rows = [
  ["Fibonacci", "0, 1, 2, 3, 5, 8, 13, 21", "Story-level estimation", "Gaps grow with uncertainty"],
  [
    "Modified Fibonacci",
    "0, 0.5, 1, 2, 3, 5, 8, 13, 20, 40, 100",
    "Mixed-size backlogs",
    "Adds broad high-end buckets",
  ],
  ["T-Shirt Sizes", "XS, S, M, L, XL, XXL", "Early, coarse sizing", "Fast categorical comparison"],
  ["Powers of 2", "1, 2, 4, 8, 16, 32, 64", "Teams wanting clear separation", "Every step doubles"],
  [
    "Linear 1–10",
    "1, 2, 3, 4, 5, 6, 7, 8, 9, 10",
    "New teams and simple workshops",
    "Familiar but more granular",
  ],
] as const;

const scaleSections = [
  [
    "Fibonacci",
    "The familiar 0, 1, 2, 3, 5, 8, 13 and 21 deck gives small work fine distinctions and larger work wider gaps. Those gaps acknowledge that uncertainty usually grows with size. Treat 13 or 21 as a prompt to ask whether the item should be split, not as a promise of duration.",
  ],
  [
    "Modified Fibonacci",
    "This deck adds 0.5 and replaces the distant high end with 20, 40 and 100. It is useful when a team sizes tiny changes and coarse initiatives in one workshop. A 40 or 100 should normally trigger decomposition before sprint planning.",
  ],
  [
    "T-Shirt Sizes",
    "XS through XXL works well when speed matters more than arithmetic: roadmap shaping, discovery or an initial pass over epics. The values are ordered, so mode, distribution and spread are meaningful; a numeric average is not.",
  ],
  [
    "Powers of 2",
    "A 1, 2, 4, 8, 16, 32 and 64 deck forces a clear choice: each card is twice its neighbour. It suits teams that prefer strong separation, although discussion can drift into whether work is literally twice as large.",
  ],
  [
    "Linear 1–10",
    "A linear scale is easy to explain and can suit workshops where participants are new to relative estimation. Because adjacent choices are close, teams should avoid debating 6 versus 7 as if either were precise.",
  ],
  [
    "Fibonacci vs Modified Fibonacci",
    "Both widen gaps as size grows. Standard Fibonacci is compact and encourages earlier splitting; Modified Fibonacci preserves very small and very large buckets for broader backlog work.",
  ],
  [
    "Fibonacci vs T-Shirt Sizes",
    "Fibonacci supports numerical Story Points and velocity trends. T-Shirt Sizes are intentionally coarser and often faster. Teams can size epics with T-shirts, split them, then estimate resulting stories with Fibonacci.",
  ],
  [
    "Fibonacci vs Powers of 2",
    "Both reduce false precision. Powers of 2 creates stronger separation, while Fibonacci offers more choices near the small end. Neither is inherently more accurate; consistency and reference items matter more.",
  ],
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const text = locale === "es" ? copy.es : copy.en;
  return buildPageMetadata({
    locale,
    href: "/estimation-scales",
    title: "Agile Estimation Scales: Fibonacci, T-Shirt Sizes & More | PokerScrum",
    description:
      "Compare Fibonacci, Modified Fibonacci, T-Shirt Sizes, Powers of 2 and Linear scales for Agile estimation and Planning Poker.",
    ogTitle: text.h1,
    ogDescription: text.intro,
  });
}

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const text = locale === "es" ? copy.es : copy.en;
  const home = getPathname({ locale, href: "/" });
  const ctaHref = home === "/" ? "/#crear-sala" : `${home}#crear-sala`;
  const faqs = [
    {
      question: "Is Fibonacci required by Scrum?",
      answer:
        "No. Scrum is intentionally incomplete and does not mandate Story Points, Planning Poker or a particular deck.",
    },
    {
      question: "Can a team change its estimation scale?",
      answer:
        "Yes, but change deliberately. Existing velocity is not directly comparable after a scale change, so record the change and rebuild reference items.",
    },
    {
      question: "Can T-Shirt Sizes have an average?",
      answer:
        "No useful numeric average exists for categorical sizes. Use distribution, mode, consensus and the ordinal spread from the smallest to largest vote.",
    },
    {
      question: "What should we do with a 40, 100 or XXL item?",
      answer:
        "Treat it as a signal that uncertainty or scope is high. Refine the outcome, identify unknowns and split it before committing it to a sprint.",
    },
    {
      question: "Do special cards affect statistics?",
      answer:
        "No. A question mark or coffee card communicates uncertainty or a pause and is excluded from numerical or ordinal calculations.",
    },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      webPageJsonLd({ locale, href: "/estimation-scales", title: text.h1, description: text.intro }),
      faqJsonLd(locale, "/estimation-scales", faqs),
    ],
  };

  return (
    <main className="noise min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <div className="border-b border-[var(--border)]">
        <SiteHeader />
      </div>
      <section className="mx-auto max-w-7xl px-6 pt-14 pb-12 lg:px-10 lg:pt-20">
        <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
          {text.eyebrow}
        </p>
        <h1 className="mt-4 max-w-5xl text-4xl font-black tracking-[-.04em] sm:text-5xl lg:text-6xl">
          {text.h1}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">{text.intro}</p>
      </section>
      <article className="mx-auto max-w-7xl space-y-16 px-6 pb-20 lg:px-10">
        <EstimationScaleExplorer selectLabel={text.select} />
        <section>
          <h2 className="text-3xl font-bold tracking-tight">{text.whatTitle}</h2>
          <p className="mt-4 max-w-4xl leading-8 text-[var(--muted)]">{text.whatBody}</p>
        </section>
        <section>
          <h2 className="text-3xl font-bold tracking-tight">{text.comparison}</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border)]">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[var(--subtle)]">
                <tr>
                  {[text.scale, text.values, text.best, text.trait].map((heading) => (
                    <th className="p-4 font-bold" key={heading}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr className="border-t border-[var(--border)]" key={row[0]}>
                    {row.map((cell) => (
                      <td
                        className="p-4 leading-6 text-[var(--muted)] first:font-semibold first:text-[var(--foreground)]"
                        key={cell}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="grid gap-10 lg:grid-cols-2">
          {scaleSections.map(([title, body]) => (
            <section key={title}>
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <p className="mt-4 leading-8 text-[var(--muted)]">{body}</p>
            </section>
          ))}
        </div>
        <section>
          <h2 className="text-3xl font-bold tracking-tight">{text.chooseTitle}</h2>
          <p className="mt-4 max-w-4xl leading-8 text-[var(--muted)]">{text.chooseBody}</p>
        </section>
        <section>
          <h2 className="text-3xl font-bold tracking-tight">{text.useTitle}</h2>
          <p className="mt-4 max-w-4xl leading-8 text-[var(--muted)]">{text.useBody}</p>
          <a
            className="mt-6 inline-flex items-center gap-2 font-semibold text-[var(--accent-strong)] hover:underline"
            href={ctaHref}
          >
            {text.cta} <ArrowRight className="size-4" />
          </a>
        </section>
        <section>
          <h2 className="text-2xl font-bold">{text.related}</h2>
          <div className="mt-5 flex flex-wrap gap-4">
            {[
              ["/story-points", "Story Points"],
              ["/planning-poker", "Planning Poker"],
              ["/agile-estimation", "Agile estimation methods"],
            ].map(([href, label]) => (
              <Link
                className="surface-card rounded-xl border border-[var(--border)] bg-[var(--panel)] px-5 py-4 font-semibold hover:border-[var(--accent-border)]"
                href={href as "/story-points" | "/planning-poker" | "/agile-estimation"}
                key={href}
              >
                {label}
              </Link>
            ))}
          </div>
        </section>
      </article>
      <FaqSection eyebrow={text.faqEyebrow} title={text.faqTitle} items={faqs} />
      <CtaSection title={text.ctaTitle} body={text.ctaBody} label={text.cta} href={ctaHref} />
      <SiteFooter />
    </main>
  );
}
