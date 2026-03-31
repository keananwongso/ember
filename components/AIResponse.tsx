export function AIResponse({ response }: { response: string }) {
  return (
    <section className="surface-card fade-rise rounded-[30px] px-5 py-5">
      <p className="mb-3 text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
        Ember heard this too
      </p>
      <p className="serif-display text-[1.35rem] leading-8 text-[var(--text-primary)]">
        {response}
      </p>
    </section>
  );
}
