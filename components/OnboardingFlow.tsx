"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { AIResponse } from "@/components/AIResponse";
import { QuestionCard } from "@/components/QuestionCard";
import {
  DEFAULT_UNIVERSITY,
  questions,
  resonanceStatements,
} from "@/lib/questions";
import {
  INSTALL_PROMPT_PENDING_STORAGE_KEY,
  ONBOARDING_STORAGE_KEY,
  WELCOME_SEEN_STORAGE_KEY,
} from "@/lib/onboarding";
import { createBrowserSupabaseClient } from "@/lib/supabase";

type Stage = "resonance" | "detour" | "question" | "signup" | "welcome";
type ChoiceDirection = 1 | -1;

type DraftPayload = {
  answerBody: string;
  aiResponse: string;
  questionBody: string;
  questionSequence: number;
};

const EXIT_DURATION = 0.32;

function TopBar({
  counter,
  secondaryLabel,
}: {
  counter?: string;
  secondaryLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
      <span>ember</span>
      <span>{counter ?? secondaryLabel ?? ""}</span>
    </div>
  );
}

function buildDraft({
  answerBody,
  aiResponse,
}: {
  answerBody: string;
  aiResponse: string;
}): DraftPayload {
  return {
    answerBody,
    aiResponse,
    questionBody: questions[0].body,
    questionSequence: questions[0].sequence_order,
  };
}

function getStatementVariants(direction: ChoiceDirection) {
  return {
    initial: {
      opacity: 0,
      y: direction === 1 ? 32 : -32,
      scale: 0.97,
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: EXIT_DURATION,
      },
    },
    exit: {
      opacity: 0,
      y: direction === 1 ? -32 : 32,
      scale: 0.97,
      transition: {
        duration: EXIT_DURATION,
      },
    },
  };
}

export function OnboardingFlow({
  initialStage = "resonance",
}: {
  initialStage?: "resonance" | "welcome";
}) {
  const router = useRouter();
  const firstQuestion = useMemo(
    () => ({
      sequenceOrder: questions[0].sequence_order,
      body: questions[0].body,
    }),
    [],
  );
  const welcomeSyncStarted = useRef(false);
  const [stage, setStage] = useState<Stage>(initialStage);
  const [statementIndex, setStatementIndex] = useState(0);
  const [notReallyCount, setNotReallyCount] = useState(0);
  const [direction, setDirection] = useState<ChoiceDirection>(1);
  const [accentFlashKey, setAccentFlashKey] = useState(0);
  const [answerBody, setAnswerBody] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isReflecting, setIsReflecting] = useState(false);
  const [isSendingLink, setIsSendingLink] = useState(false);
  const [welcomeSyncState, setWelcomeSyncState] = useState<
    "idle" | "syncing" | "ready" | "error"
  >(initialStage === "welcome" ? "syncing" : "idle");

  const syncWelcomeDraft = async () => {
    const rawDraft = localStorage.getItem(ONBOARDING_STORAGE_KEY);

    if (!rawDraft) {
      setWelcomeSyncState("ready");
      return;
    }

    setWelcomeSyncState("syncing");

    try {
      const draft = JSON.parse(rawDraft) as Partial<DraftPayload>;

      if (!draft.answerBody?.trim()) {
        localStorage.removeItem(ONBOARDING_STORAGE_KEY);
        setWelcomeSyncState("ready");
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
      setWelcomeSyncState("ready");
    } catch {
      setWelcomeSyncState("error");
    }
  };

  useEffect(() => {
    if (stage !== "welcome") {
      return;
    }

    if (localStorage.getItem(WELCOME_SEEN_STORAGE_KEY) === "1") {
      router.replace("/home");
    }
  }, [router, stage]);

  useEffect(() => {
    if (stage !== "welcome" || welcomeSyncStarted.current) {
      return;
    }

    welcomeSyncStarted.current = true;
    void syncWelcomeDraft();
  }, [stage]);

  const handleStatementChoice = (isThisMe: boolean) => {
    const nextDirection: ChoiceDirection = isThisMe ? 1 : -1;
    const nextNotReallyCount = isThisMe ? notReallyCount : notReallyCount + 1;

    setDirection(nextDirection);
    setError("");
    setInfo("");

    if (isThisMe) {
      setAccentFlashKey((current) => current + 1);
    }

    if (statementIndex === resonanceStatements.length - 1) {
      setNotReallyCount(nextNotReallyCount);
      setStage(
        nextNotReallyCount === resonanceStatements.length ? "detour" : "question",
      );
      return;
    }

    setNotReallyCount(nextNotReallyCount);
    setStatementIndex((current) => current + 1);
  };

  const saveDraftToStorage = () => {
    const draft = buildDraft({
      answerBody,
      aiResponse,
    });

    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(draft));
  };

  const handleReflection = async () => {
    setError("");
    setInfo("");
    setIsReflecting(true);

    try {
      const response = await fetch("/api/ai-response", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          answerBody,
          questionBody: firstQuestion.body,
        }),
      });

      const payload = (await response.json()) as { response?: string; error?: string };

      if (!response.ok || !payload.response) {
        throw new Error(payload.error ?? "Unable to reflect on your answer right now.");
      }

      setAiResponse(payload.response);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to reflect on your answer right now.",
      );
    } finally {
      setIsReflecting(false);
    }
  };

  const handleMagicLink = async () => {
    setError("");
    setInfo("");
    setIsSendingLink(true);

    try {
      saveDraftToStorage();

      const supabase = createBrowserSupabaseClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        "/?welcome=1",
      )}`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            name: name.trim(),
            university: DEFAULT_UNIVERSITY,
          },
        },
      });

      if (authError) {
        throw authError;
      }

      setInfo("Magic link sent. Open it, and Ember will pick up where you left off.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to send the magic link right now.",
      );
    } finally {
      setIsSendingLink(false);
    }
  };

  const handleWelcomeContinue = () => {
    localStorage.setItem(WELCOME_SEEN_STORAGE_KEY, "1");
    localStorage.setItem(INSTALL_PROMPT_PENDING_STORAGE_KEY, "1");
    router.push("/question");
  };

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

  if (stage === "welcome") {
    return (
      <div className="flex min-h-[100svh] flex-col px-5 pb-8 pt-6 md:px-8 lg:min-h-[calc(100svh-4rem)] lg:px-10 lg:pb-10 lg:pt-10">
        <TopBar secondaryLabel="welcome" />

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
                  {welcomeSyncState === "syncing"
                    ? "Saving the answer you wrote before signing up..."
                    : welcomeSyncState === "error"
                      ? "That first answer has not made it into your account yet."
                      : "Your first answer is ready to be revisited."}
                </p>

                {welcomeSyncState === "error" ? (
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
                  onClick={handleWelcomeContinue}
                  disabled={welcomeSyncState !== "ready"}
                >
                  See your first answer
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100svh] flex-col px-5 pb-6 pt-6 md:px-8 lg:min-h-[calc(100svh-4rem)] lg:px-10 lg:pb-10 lg:pt-10">
      {stage === "resonance" ? (
        <section className="flex min-h-0 flex-1 flex-col">
          <TopBar counter={`${statementIndex + 1} / ${resonanceStatements.length}`} />

          <div className="flex flex-1 flex-col justify-between overflow-hidden py-8">
            <div className="flex flex-1 items-center justify-center">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={statementIndex}
                  custom={direction}
                  variants={getStatementVariants(direction)}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="w-full"
                >
                  <p className="serif-display mx-auto max-w-[11ch] text-center text-[2.6rem] leading-[1.02] text-[var(--text-primary)]">
                    {resonanceStatements[statementIndex]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="ui-button ui-button-ghost rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                  onClick={() => handleStatementChoice(false)}
                >
                  Not really
                </motion.button>
                <motion.button
                  key={accentFlashKey}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  animate={
                    accentFlashKey === 0
                      ? { borderColor: "rgba(200, 169, 110, 0.4)" }
                      : {
                          borderColor: [
                            "rgba(200, 169, 110, 0.4)",
                            "rgba(200, 169, 110, 1)",
                            "rgba(200, 169, 110, 0.4)",
                          ],
                        }
                  }
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="ui-button rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                  onClick={() => handleStatementChoice(true)}
                >
                  This is me
                </motion.button>
              </div>

              <div className="flex items-center justify-center gap-2">
                {resonanceStatements.map((statement, index) => (
                  <motion.span
                    key={statement}
                    className="block h-[6px] rounded-full"
                    animate={{
                      width: index === statementIndex ? 20 : 6,
                      backgroundColor:
                        index === statementIndex
                          ? "var(--accent)"
                          : "rgba(110, 100, 88, 0.7)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      duration: 0.3,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {stage === "detour" ? (
        <div className="flex flex-1 flex-col">
          <TopBar secondaryLabel="a small note" />
          <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10">
            <p className="serif-display max-w-[12ch] text-center text-[2.45rem] leading-[1.03] text-[var(--text-primary)]">
              Maybe you&apos;re further along than most. The questions are still worth
              asking.
            </p>
            <button
              type="button"
              className="ui-button rounded-full px-6 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
              onClick={() => setStage("question")}
            >
              Keep going
            </button>
          </div>
        </div>
      ) : null}

      {stage === "question" ? (
        <div className="flex flex-1 flex-col">
          <TopBar secondaryLabel="first question" />
          <div className="mt-6 space-y-5">
            <QuestionCard
              intro="We see you"
              questionBody={firstQuestion.body}
              value={answerBody}
              placeholder="Take your time. There's no right answer."
              submitLabel="Let Ember answer back"
              note="We see you. Here's your first question."
              isPending={isReflecting}
              onChange={setAnswerBody}
              onSubmit={handleReflection}
            />

            {error ? (
              <p className="text-[0.72rem] leading-6 text-[var(--danger)]">{error}</p>
            ) : null}

            {aiResponse ? (
              <div className="space-y-4">
                <AIResponse response={aiResponse} />
                <div className="surface-card rounded-[28px] px-5 py-5">
                  <p className="serif-display text-[1.35rem] leading-8 text-[var(--text-primary)]">
                    Want to save this and keep going?
                  </p>
                  <p className="mt-2 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
                    No passwords. Just a link that brings you back to this exact spot.
                  </p>
                  <button
                    type="button"
                    className="ui-button mt-4 w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                    onClick={() => {
                      saveDraftToStorage();
                      setStage("signup");
                    }}
                  >
                    Keep going
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {stage === "signup" ? (
        <div className="flex flex-1 flex-col">
          <TopBar secondaryLabel="magic link" />
          <section className="surface-card mt-6 rounded-[32px] px-5 py-5">
            <div className="space-y-4">
              <p className="serif-display text-[2rem] leading-[1.04] text-[var(--text-primary)]">
                No passwords. We&apos;ll send you a link.
              </p>
              <p className="text-[0.76rem] leading-6 text-[var(--text-secondary)]">
                Your first answer is already waiting in this browser. Signing up just
                makes it yours.
              </p>

              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="What should Ember call you?"
                className="ui-field rounded-full px-4 py-3 text-[0.78rem]"
              />
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="your.name@ubc.ca"
                type="email"
                className="ui-field rounded-full px-4 py-3 text-[0.78rem]"
              />

              <button
                type="button"
                className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                onClick={handleMagicLink}
                disabled={!name.trim() || !email.trim() || isSendingLink}
              >
                {isSendingLink ? "Sending..." : "Send magic link"}
              </button>

              {error ? (
                <p className="text-[0.72rem] leading-6 text-[var(--danger)]">{error}</p>
              ) : null}

              {info ? (
                <p className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">
                  {info}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
