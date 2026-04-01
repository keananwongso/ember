import Link from "next/link";
import { redirect } from "next/navigation";

import { AnswerCard } from "@/components/AnswerCard";
import { AppFrame } from "@/components/AppFrame";
import { ConfigCard } from "@/components/ConfigCard";
import { getHomeSummary } from "@/lib/data";
import {
  getViewerContext,
  hasServiceRoleEnv,
  hasSupabaseEnv,
} from "@/lib/supabase-server";

export default async function HomePage() {
  if (!hasSupabaseEnv() || !hasServiceRoleEnv()) {
    return (
      <AppFrame
        eyebrow="Home"
        title="Your ember is waiting."
        description="Finish configuration first, then this page becomes the daily return point."
        bottomNav
      >
        <ConfigCard />
      </AppFrame>
    );
  }

  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/auth?next=/home");
  }

  const summary = await getHomeSummary(viewer.profile);

  return (
    <AppFrame bottomNav>
      <div className="space-y-5">
        <header className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            Home
          </p>
          {summary.currentStreak > 0 ? (
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Day {summary.currentStreak}
            </p>
          ) : null}
          <h1 className="serif-display text-[2.35rem] leading-[0.98] text-[var(--text-primary)]">
            {summary.greeting}, {summary.user.name ?? "there"}.
          </h1>
          <p className="max-w-[30ch] text-[0.76rem] leading-6 text-[var(--text-secondary)]">
            Return to the question. Let the feed meet you only after you&apos;ve met
            yourself.
          </p>
        </header>

        <section className="surface-card rounded-[30px] px-5 py-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            Yesterday
          </p>
          <p className="serif-display mt-4 text-[1.55rem] leading-9 text-[var(--text-primary)]">
            {summary.yesterdayResonanceCount > 0
              ? `${summary.yesterdayResonanceCount} people felt your answer.`
              : "No one has touched yesterday's answer yet. Quiet still counts."}
          </p>
        </section>

        <Link
          href="/question"
          className="surface-card block rounded-[32px] px-5 py-5 transition hover:border-[rgba(200,169,110,0.45)]"
        >
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            Today&apos;s ritual
          </p>
          <h2 className="serif-display mt-4 text-[2rem] leading-[1.04] text-[var(--text-primary)]">
            Your question is waiting.
          </h2>
          <p className="mt-3 max-w-[28ch] text-[0.76rem] leading-6 text-[var(--text-secondary)]">
            {summary.nextQuestion?.body ?? "The current bank is complete. Sit with what surfaced."}
          </p>
        </Link>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
                A glimpse of the feed
              </p>
              <h2 className="serif-display mt-2 text-[1.85rem] leading-[1.04] text-[var(--text-primary)]">
                Other students are answering too.
              </h2>
            </div>
            <Link
              href="/discover"
              className="text-[0.68rem] uppercase tracking-[0.24em] text-[var(--accent)]"
            >
              Open feed
            </Link>
          </div>

          {summary.feedPreview.length > 0 ? (
            <div className="space-y-4">
              {summary.feedPreview.map((item) => (
                <AnswerCard
                  key={item.id}
                  item={item}
                  compact
                  disableActions
                  hideThreadCta
                />
              ))}
            </div>
          ) : (
            <section className="surface-card rounded-[30px] px-5 py-5">
              <p className="serif-display text-[1.45rem] leading-9 text-[var(--text-primary)]">
                Be the first ember. Answer your question.
              </p>
            </section>
          )}
        </section>
      </div>
    </AppFrame>
  );
}
