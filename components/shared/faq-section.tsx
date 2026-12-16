export type FaqItem = { question: string; answer: string };

export function FaqSection({
  eyebrow,
  title,
  items,
  pokerDecor = false,
}: {
  eyebrow: string;
  title: string;
  items: FaqItem[];
  pokerDecor?: boolean;
}) {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
      <div className="mx-auto max-w-4xl px-6 py-20 lg:py-24">
        <p className="text-center text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
          {eyebrow}
        </p>
        <h2 className="mt-4 text-center text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        <div className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {items.map((item) => (
            <details className="group py-5" key={item.question}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold">
                {item.question}
                <span
                  className={
                    pokerDecor
                      ? "faq-card grid h-8 w-6 shrink-0 place-items-center text-xs font-black transition-transform group-open:rotate-6"
                      : "text-xl text-[var(--accent-strong)] transition-transform group-open:rotate-45"
                  }
                >
                  {pokerDecor ? "?" : "+"}
                </span>
              </summary>
              <p className="mt-3 max-w-3xl pr-10 leading-7 text-[var(--muted)]">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
