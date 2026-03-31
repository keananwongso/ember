"use client";

import { useState } from "react";

import { AIResponse } from "@/components/AIResponse";
import { QuestionCard } from "@/components/QuestionCard";
import type { QuestionState } from "@/lib/types";

export function QuestionExperience({
  initialState,
}: {
  initialState: QuestionState;
}) {
  const [state, setState] = useState(initialState);
  const [answerBody, setAnswerBody] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!state.question) {
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/answers", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          answerBody,
          questionId: state.question.id,
          questionSequence: state.question.sequence_order,
        }),
      });

      const payload = (await response.json()) as {
        answer?: QuestionState["answer"];
        error?: string;
      };

      if (!response.ok || !payload.answer) {
        throw new Error(payload.error ?? "Unable to save your answer.");
      }

      setState({
        status: "answered",
        question: state.question,
        answer: payload.answer,
      });
      setAnswerBody("");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to save your answer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (state.status === "complete") {
    return (
      <section className="surface-card rounded-[32px] px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
          Complete for now
        </p>
        <h2 className="serif-display mt-4 text-[2rem] leading-[1.04] text-[var(--text-primary)]">
          You&apos;ve reached the end of the current question bank.
        </h2>
        <p className="mt-3 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
          Sit with what surfaced. The next set of questions can wait.
        </p>
      </section>
    );
  }

  if (state.status === "answered" && state.answer) {
    return (
      <div className="space-y-5">
        <section className="surface-card rounded-[32px] px-5 py-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            Today&apos;s answer
          </p>
          <h2 className="serif-display mt-4 text-[2rem] leading-[1.06] text-[var(--text-primary)]">
            {state.question?.body ?? "Your answer"}
          </h2>
          <p className="serif-display mt-5 text-[1.45rem] leading-9 text-[var(--text-primary)]">
            {state.answer.body}
          </p>
          <p className="mt-4 text-[0.72rem] uppercase tracking-[0.24em] text-[var(--accent)]">
            {state.answer.resonanceCount} people felt your answer.
          </p>
        </section>

        {state.answer.ai_response ? <AIResponse response={state.answer.ai_response} /> : null}
      </div>
    );
  }

  if (!state.question) {
    return (
      <section className="surface-card rounded-[32px] px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
          Question bank missing
        </p>
        <h2 className="serif-display mt-4 text-[1.8rem] leading-[1.06] text-[var(--text-primary)]">
          Ember is ready, but the questions haven&apos;t been seeded in Supabase yet.
        </h2>
        <p className="mt-3 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
          Run the schema file, then come back here.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <QuestionCard
        intro="Today"
        questionBody={state.question.body}
        value={answerBody}
        placeholder="Take your time. There's no right answer."
        submitLabel="Share anonymously"
        note="Your answer is shared anonymously with students at UBC."
        isPending={isSubmitting}
        onChange={setAnswerBody}
        onSubmit={handleSubmit}
      />

      {error ? <p className="text-[0.72rem] text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
