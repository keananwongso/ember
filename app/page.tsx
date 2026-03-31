import { redirect } from "next/navigation";

import { OnboardingFlow } from "@/components/OnboardingFlow";
import { getSessionUser } from "@/lib/supabase-server";

function LandingRail() {
  return (
    <aside className="shell-rail">
      <div className="shell-rail-card flex h-full flex-col justify-between px-8 py-9">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.48em] text-[var(--text-muted)]">
              Ember
            </p>
            <div className="h-px w-14 bg-[rgba(200,169,110,0.36)]" />
          </div>

          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
              Seen, not watched
            </p>
            <h1 className="serif-display text-balance text-[3.55rem] leading-[0.9] text-[var(--text-primary)]">
              A handwritten place to meet the person you are becoming.
            </h1>
            <p className="max-w-[28ch] text-[0.84rem] leading-7 text-[var(--text-secondary)]">
              One question a day, shared anonymously with other students who are still
              figuring it out too.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-[rgba(42,37,32,0.88)] bg-[rgba(255,255,255,0.03)] px-5 py-5">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
              What stays out
            </p>
            <p className="serif-display mt-4 text-[1.52rem] leading-8 text-[var(--text-primary)]">
              No profiles. No public persona. No pressure to look resolved.
            </p>
          </div>
          <p className="max-w-[28ch] text-[0.72rem] leading-7 text-[var(--text-muted)]">
            The point is not to optimize yourself. The point is to notice what is true.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const user = await getSessionUser();
  const resolvedSearchParams = await searchParams;
  const shouldShowWelcome = resolvedSearchParams.welcome === "1";

  if (user && !shouldShowWelcome) {
    redirect("/home");
  }

  return (
    <main className="app-shell page-turn">
      <div className="shell-stage">
        <div className="shell-grid">
          <LandingRail />
          <div className="shell-column">
            <OnboardingFlow initialStage={shouldShowWelcome ? "welcome" : "resonance"} />
          </div>
        </div>
      </div>
    </main>
  );
}
