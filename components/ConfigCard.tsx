export function ConfigCard() {
  return (
    <section className="surface-card rounded-[32px] px-5 py-5">
      <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
        Configuration needed
      </p>
      <h2 className="serif-display mt-4 text-[1.9rem] leading-[1.04] text-[var(--text-primary)]">
        Ember needs its Supabase keys before this part of the app can wake up.
      </h2>
      <p className="mt-3 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
        Set <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
        <code>SUPABASE_SERVICE_ROLE_KEY</code> in your environment, then reload.
      </p>
    </section>
  );
}
