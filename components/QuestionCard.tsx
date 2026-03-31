"use client";

import type { ReactNode } from "react";

type QuestionCardProps = {
  intro?: string;
  questionBody: string;
  value: string;
  placeholder: string;
  submitLabel: string;
  note?: string;
  disabled?: boolean;
  isPending?: boolean;
  footer?: ReactNode;
  onChange: (value: string) => void;
  onSubmit: () => void | Promise<void>;
};

export function QuestionCard({
  intro,
  questionBody,
  value,
  placeholder,
  submitLabel,
  note,
  disabled = false,
  isPending = false,
  footer,
  onChange,
  onSubmit,
}: QuestionCardProps) {
  return (
    <section className="surface-card rounded-[32px] px-5 py-5">
      <div className="space-y-4">
        {intro ? (
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            {intro}
          </p>
        ) : null}

        <h2 className="serif-display text-balance text-[2rem] leading-[1.06] text-[var(--text-primary)]">
          {questionBody}
        </h2>

        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="ui-field min-h-[180px] rounded-[26px] px-4 py-4 text-[0.86rem] leading-7"
          disabled={disabled || isPending}
        />

        {note ? (
          <p className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">
            {note}
          </p>
        ) : null}

        <button
          type="button"
          className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
          onClick={() => void onSubmit()}
          disabled={disabled || isPending || !value.trim()}
        >
          {isPending ? "Holding the page..." : submitLabel}
        </button>

        {footer}
      </div>
    </section>
  );
}
