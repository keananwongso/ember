"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { INSTALL_PROMPT_PENDING_STORAGE_KEY, ONBOARDING_STORAGE_KEY } from "@/lib/onboarding";

type DraftPayload = {
  answerBody: string;
  aiResponse?: string;
  questionSequence?: number;
};

type SyncState = "idle" | "syncing" | "ready" | "error";

const milestoneRows = [
  {
    when: "Day 1",
    what: "Your first answer is out there. Someone at UBC might already resonate with it.",
  },
  {
    when: "Day 3",
    what: "You start to notice patterns in how you answer. The questions get harder. That's the point.",
  },
  {
    when: "Day 7",
    what: "At least one person will have resonated with something you wrote. You are not alone in this.",
  },
  {
    when: "Day 10",
    what: "You will have said something you have never said out loud before.",
  },
  {
    when: "Day 14",
    what: "You will know yourself a little better than when you started. That's the whole point.",
  },
] as const;

function TopBar() {
  return (
    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
      <span>ember</span>
      <span>welcome</span>
    </div>
  );
}

export function WelcomeExperience() {
  const router = useRouter();
  const syncStarted = useRef(false);
  const [syncState, setSyncState] = useState<SyncState>("syncing");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const syncWelcomeDraft = async () => {
    const rawDraft = localStorage.getItem(ONBOARDING_STORAGE_KEY);

    if (!rawDraft) {
      setSyncState("ready");
      return;
    }

    setSyncState("syncing");
    setError("");

    try {
      const draft = JSON.parse(rawDraft) as Partial<DraftPayload>;

      if (!draft.answerBody?.trim()) {
        localStorage.removeItem(ONBOARDING_STORAGE_KEY);
        setSyncState("ready");
        return;
      }

      const response = await fetch("/api/answers", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          answerBody: draft.answerBody,
          aiResponse: draft.aiResponse,
          questionSequence: draft.questionSequence ?? 1,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        const shouldTreatAsDone =
          payload.error?.includes("already been answered") ||
          payload.error?.includes("No questions remain");

        if (!shouldTreatAsDone) {
          throw new Error(payload.error ?? "Unable to save your first answer yet.");
        }
      }

      localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      setSyncState("ready");
    } catch (caughtError) {
      setSyncState("error");
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save your first answer yet.",
      );
    }
  };

  useEffect(() => {
    if (syncStarted.current) {
      return;
    }

    syncStarted.current = true;
    void syncWelcomeDraft();
  }, []);

  const handleContinue = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/onboarding/welcome", {
        method: "POST",
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to finish setup right now.");
      }

      localStorage.setItem(INSTALL_PROMPT_PENDING_STORAGE_KEY, "1");
      router.push("/question");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to finish setup right now.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="landing-flow">
      <div className="landing-flow-inner">
        <div className="mx-auto flex min-h-[100svh] w-full max-w-[760px] flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          <TopBar />

          <div className="mt-6 flex-1 overflow-y-auto pb-4">
            <div className="space-y-5">
              <section className="surface-card rounded-[32px] px-5 py-5">
                <p className="serif-display text-[1.58rem] leading-9 text-[var(--text-primary)]">
                  You just answered something most people never say out loud. That took
                  something.
                </p>
                <p className="mt-4 text-[0.76rem] leading-7 text-[var(--text-secondary)]">
                  Every day, one question. You answer honestly. We reflect it back.
                </p>
                <p className="mt-4 text-[0.76rem] leading-7 text-[var(--text-secondary)]">
                  Your answers are shared anonymously with other students at UBC -- no
                  name, no photo, just your words. Others can resonate with what you
                  write. Sometimes someone will reply. You never have to reveal who you
                  are unless you want to.
                </p>
                <p className="mt-4 text-[0.76rem] leading-7 text-[var(--text-secondary)]">
                  This isn&apos;t a social network. Nobody is performing here. It&apos;s
                  just people figuring out the same things you are.
                </p>
                <p className="mt-4 text-[0.76rem] leading-7 text-[var(--text-secondary)]">
                  Come back tomorrow for your next question.
                </p>
              </section>

              <section className="surface-card rounded-[32px] px-5 py-5">
                <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
                  What this becomes
                </p>
                <div className="mt-4 overflow-hidden rounded-[24px] border border-[rgba(42,37,32,0.9)]">
                  <table className="w-full border-collapse text-left">
                    <thead className="bg-[rgba(255,255,255,0.02)] text-[0.64rem] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-3 font-medium">By when</th>
                        <th className="px-4 py-3 font-medium">What happens</th>
                      </tr>
                    </thead>
                    <tbody className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">
                      {milestoneRows.map((row, index) => (
                        <tr
                          key={row.when}
                          className={index < 4 ? "border-b border-[rgba(42,37,32,0.9)]" : ""}
                        >
                          <td className="align-top px-4 py-4 text-[var(--text-primary)]">
                            {row.when}
                          </td>
                          <td className="px-4 py-4">{row.what}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 space-y-3">
                  <p className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">
                    {syncState === "syncing"
                      ? "Saving the answer you wrote before signing up..."
                      : syncState === "error"
                        ? "That first answer has not made it into your account yet."
                        : "Your first answer is ready to be revisited."}
                  </p>

                  {syncState === "error" ? (
                    <button
                      type="button"
                      className="ui-button ui-button-ghost w-full rounded-full px-4 py-3 text-[0.7rem] uppercase tracking-[0.22em]"
                      onClick={() => {
                        void syncWelcomeDraft();
                      }}
                    >
                      Try saving again
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                    onClick={handleContinue}
                    disabled={syncState !== "ready" || isSubmitting}
                  >
                    {isSubmitting ? "Opening your first answer..." : "See your first answer"}
                  </button>

                  {error ? (
                    <p className="text-[0.72rem] leading-6 text-[var(--danger)]">{error}</p>
                  ) : null}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
