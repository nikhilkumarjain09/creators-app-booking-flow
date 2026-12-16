/** Shared layout for static policy pages (Terms, Privacy). Server-safe. */
export function LegalDoc({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}) {
  return (
    <article className="mx-auto max-w-[720px] px-8 pb-20 pt-14">
      <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-brand">Legal</p>
      <h1 className="mt-3 text-[36px] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
      <p className="mt-2 text-[13px] text-muted">Last updated {updated}</p>
      <div className="mt-6 rounded-[12px] border border-line bg-soft px-4 py-3 text-[13px] leading-[20px] text-ink-2">
        Creators.app is a demo product built for a design exercise. This page is sample content and not a binding agreement.
      </div>
      <p className="mt-8 text-[15px] leading-[26px] text-ink-2">{intro}</p>
      <nav aria-label="On this page" className="mt-8 rounded-[14px] border border-line p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">On this page</p>
        <ol className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
          {sections.map((s, i) => (
            <li key={s.heading}>
              <a href={`#s${i + 1}`} className="text-ink-2 transition-colors hover:text-brand">
                {i + 1}. {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {sections.map((s, i) => (
        <section key={s.heading} id={`s${i + 1}`} className="mt-10 scroll-mt-24">
          <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">
            {i + 1}. {s.heading}
          </h2>
          {s.body.map((p) => (
            <p key={p} className="mt-3 text-[15px] leading-[26px] text-ink-2">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
