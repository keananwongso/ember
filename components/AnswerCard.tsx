"use client";

import type { FeedItem } from "@/lib/types";

function FlameIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M12 2c1.5 2.8 1.8 4.7.7 6.4-.8 1.3-2.2 2.2-2.7 3.6-.4 1.1-.3 2.5.3 3.6.4-1.1 1.3-2 2.5-2.7 1.4-.8 3-1.8 3.9-3.4 1.1 1.4 1.8 3.3 1.8 5.1A6.5 6.5 0 1 1 6 14c0-2.8 1.6-5.4 4.2-7.1" />
    </svg>
  );
}

type AnswerCardProps = {
  item: FeedItem;
  compact?: boolean;
  disableActions?: boolean;
  hideThreadCta?: boolean;
  isWorking?: boolean;
  onToggleResonance?: (answerId: string, nextValue: boolean) => void;
  onStartThread?: (answerId: string) => void;
  onReport?: (answerId: string) => void;
};

export function AnswerCard({
  item,
  compact = false,
  disableActions = false,
  hideThreadCta = false,
  isWorking = false,
  onToggleResonance,
  onStartThread,
  onReport,
}: AnswerCardProps) {
  return (
    <article className="surface-card rounded-[30px] px-5 py-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="max-w-[24ch] text-[0.66rem] leading-5 text-[var(--text-muted)]">
          {item.questionBody}
        </p>
        <span className="text-[0.6rem] uppercase tracking-[0.24em] text-[var(--text-muted)]">
          {item.createdLabel}
        </span>
      </div>

      <p
        className={`serif-display text-[var(--text-primary)] ${
          compact ? "text-[1.3rem] leading-8" : "text-[1.55rem] leading-9"
        }`}
      >
        {item.body}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-[rgba(42,37,32,0.9)] px-3 py-2 text-[0.7rem] uppercase tracking-[0.18em] text-[var(--text-secondary)] transition hover:border-[rgba(200,169,110,0.6)] hover:text-[var(--accent)]"
          onClick={() => onToggleResonance?.(item.id, !item.hasResonated)}
          disabled={disableActions || isWorking || !onToggleResonance}
        >
          <FlameIcon active={item.hasResonated} />
          <span>{item.resonanceCount} felt this</span>
        </button>

        <div className="flex items-center gap-3">
          {onReport ? (
            <button
              type="button"
              className="text-[0.62rem] uppercase tracking-[0.24em] text-[var(--text-muted)] transition hover:text-[var(--accent)]"
              onClick={() => onReport(item.id)}
              disabled={disableActions || isWorking}
            >
              Report
            </button>
          ) : null}
          <span className="text-[0.66rem] leading-5 text-[var(--text-muted)]">
            Anonymous, same campus
          </span>
        </div>
      </div>

      {!hideThreadCta && item.canStartThread && onStartThread ? (
        <div className="mt-5 rounded-[24px] border border-[rgba(200,169,110,0.24)] bg-[rgba(200,169,110,0.08)] px-4 py-4">
          <p className="serif-display text-[1.15rem] text-[var(--text-primary)]">
            You found each other.
          </p>
          <p className="mt-2 text-[0.72rem] leading-6 text-[var(--text-secondary)]">
            Both of you have already resonated with each other's words. That is the only way a thread opens.
          </p>
          <button
            type="button"
            className="ui-button mt-4 rounded-full px-4 py-3 text-[0.7rem] uppercase tracking-[0.22em]"
            onClick={() => onStartThread(item.id)}
            disabled={isWorking}
          >
            {isWorking ? "Opening..." : "Start anonymous thread"}
          </button>
        </div>
      ) : null}
    </article>
  );
}
