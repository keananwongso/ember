import type { ReactNode } from "react";

import { BottomNav } from "@/components/BottomNav";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";

function DesktopRail({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const hasPageHeader = Boolean(eyebrow || title || description);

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

          {hasPageHeader ? (
            <div className="space-y-4">
              {eyebrow ? (
                <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
                  {eyebrow}
                </p>
              ) : null}
              {title ? (
                <h1 className="serif-display text-balance text-[3.4rem] leading-[0.92] text-[var(--text-primary)]">
                  {title}
                </h1>
              ) : null}
              {description ? (
                <p className="max-w-[28ch] text-[0.84rem] leading-7 text-[var(--text-secondary)]">
                  {description}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
                Seen, not watched
              </p>
              <h1 className="serif-display text-balance text-[3.2rem] leading-[0.92] text-[var(--text-primary)]">
                A quieter place to figure out who you are becoming.
              </h1>
              <p className="max-w-[28ch] text-[0.84rem] leading-7 text-[var(--text-secondary)]">
                One question a day, anonymous by default, with just enough resonance to
                remind you that other people are still becoming too.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-[rgba(42,37,32,0.88)] bg-[rgba(255,255,255,0.03)] px-5 py-5">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
              The rule
            </p>
            <p className="serif-display mt-4 text-[1.55rem] leading-8 text-[var(--text-primary)]">
              If it feels like performance, it does not belong here.
            </p>
          </div>
          <p className="max-w-[28ch] text-[0.72rem] leading-7 text-[var(--text-muted)]">
            No profiles, no follower counts, no public selves to maintain. Just a slower
            kind of honesty.
          </p>
        </div>
      </div>
    </aside>
  );
}

export function AppFrame({
  children,
  eyebrow,
  title,
  description,
  bottomNav = false,
}: {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  description?: string;
  bottomNav?: boolean;
}) {
  return (
    <main className="app-shell page-turn">
      <div className="shell-stage">
        <div className="shell-grid">
          <DesktopRail eyebrow={eyebrow} title={title} description={description} />

          <div className="shell-column">
            <div className="relative flex min-h-[100svh] w-full flex-col px-5 pb-28 pt-6 md:px-8 lg:min-h-[calc(100svh-4rem)] lg:px-10 lg:pb-32 lg:pt-10">
              {(eyebrow || title || description) && (
                <header className="mb-6 space-y-2 lg:hidden">
                  {eyebrow ? (
                    <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
                      {eyebrow}
                    </p>
                  ) : null}
                  {title ? (
                    <h1 className="serif-display text-balance text-[2.25rem] leading-[0.95] text-[var(--text-primary)]">
                      {title}
                    </h1>
                  ) : null}
                  {description ? (
                    <p className="max-w-[32ch] text-[0.78rem] leading-6 text-[var(--text-secondary)]">
                      {description}
                    </p>
                  ) : null}
                </header>
              )}

              <div className="relative z-10 flex-1">{children}</div>
            </div>
          </div>
        </div>
      </div>

      {bottomNav ? <BottomNav /> : null}
      <PWAInstallPrompt />
    </main>
  );
}
