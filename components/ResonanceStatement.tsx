type ResonanceStatementProps = {
  statement: string;
  index: number;
  total: number;
  onChoose: (choice: boolean) => void;
};

export function ResonanceStatement({
  statement,
  index,
  total,
  onChoose,
}: ResonanceStatementProps) {
  return (
    <section className="flex min-h-[70vh] flex-col justify-between">
      <div className="space-y-5 pt-12">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
          Resonance {index + 1}/{total}
        </p>
        <h2 className="serif-display text-balance text-[2.35rem] leading-[1.04] text-[var(--text-primary)]">
          {statement}
        </h2>
        <p className="max-w-[28ch] text-[0.78rem] leading-6 text-[var(--text-secondary)]">
          Nothing is saved here. This is only the app learning how to meet you.
        </p>
      </div>

      <div className="space-y-5 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="ui-button rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
            onClick={() => onChoose(true)}
          >
            This is me
          </button>
          <button
            type="button"
            className="ui-button ui-button-ghost rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
            onClick={() => onChoose(false)}
          >
            Not really
          </button>
        </div>

        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: total }).map((_, dotIndex) => (
            <span
              key={dotIndex}
              className={`ember-dot ${
                dotIndex === index ? "ember-dot-active" : ""
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
