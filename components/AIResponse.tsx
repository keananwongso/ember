import type { CrisisResource } from "@/lib/safety";

function ThumbIcon({
  direction,
  active,
}: {
  direction: "up" | "down";
  active: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "up" ? (
        <path d="M10 20V10.5L14.3 4a1.4 1.4 0 0 1 2.5.9L16.2 10H20a2 2 0 0 1 2 2v1.4a2 2 0 0 1-.2.9l-2.1 4.3A2 2 0 0 1 17.9 20H10Zm-6 0h4V10H4.8A1.8 1.8 0 0 0 3 11.8v6.4A1.8 1.8 0 0 0 4.8 20Z" />
      ) : (
        <path d="M14 4v9.5L9.7 20a1.4 1.4 0 0 1-2.5-.9L7.8 14H4a2 2 0 0 1-2-2v-1.4a2 2 0 0 1 .2-.9l2.1-4.3A2 2 0 0 1 6.1 4H14Zm6 0h-4v10h3.2A1.8 1.8 0 0 0 21 12.2V5.8A1.8 1.8 0 0 0 19.2 4Z" />
      )}
    </svg>
  );
}

export function AIResponse({
  response,
  crisis = false,
  resources = [],
  onDismiss,
  responseRating,
  onRate,
  isRatingPending = false,
}: {
  response: string;
  crisis?: boolean;
  resources?: CrisisResource[];
  onDismiss?: () => void;
  responseRating?: -1 | 1 | null;
  onRate?: (rating: -1 | 1) => void;
  isRatingPending?: boolean;
}) {
  return (
    <section className="surface-card fade-rise rounded-[30px] px-5 py-5">
      <p className="mb-3 text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
        {crisis ? "Pause here" : "Ember heard this too"}
      </p>
      <p className="serif-display text-[1.35rem] leading-8 text-[var(--text-primary)]">
        {response}
      </p>

      {!crisis && onRate ? (
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            aria-label="Thumbs up"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(42,37,32,0.9)] bg-[rgba(255,255,255,0.02)] transition hover:border-[rgba(200,169,110,0.5)]"
            onClick={() => onRate(1)}
            disabled={isRatingPending}
          >
            <ThumbIcon direction="up" active={responseRating === 1} />
          </button>
          <button
            type="button"
            aria-label="Thumbs down"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(42,37,32,0.9)] bg-[rgba(255,255,255,0.02)] transition hover:border-[rgba(200,169,110,0.5)]"
            onClick={() => onRate(-1)}
            disabled={isRatingPending}
          >
            <ThumbIcon direction="down" active={responseRating === -1} />
          </button>
        </div>
      ) : null}

      {crisis ? (
        <div className="mt-5 space-y-3">
          <div className="rounded-[24px] border border-[rgba(200,169,110,0.24)] bg-[rgba(200,169,110,0.08)] px-4 py-4">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Reach someone now
            </p>
            <div className="mt-3 space-y-3">
              {resources.map((resource) => (
                <div
                  key={resource.name}
                  className="text-[0.76rem] leading-6 text-[var(--text-secondary)]"
                >
                  <p className="text-[var(--text-primary)]">{resource.name}</p>
                  {resource.number ? <p>{resource.number}</p> : null}
                  {resource.text ? <p>{resource.text}</p> : null}
                </div>
              ))}
            </div>
          </div>

          {onDismiss ? (
            <button
              type="button"
              className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
              onClick={onDismiss}
            >
              I hear you
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
