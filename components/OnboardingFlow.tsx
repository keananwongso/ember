"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AIResponse } from "@/components/AIResponse";
import { QuestionCard } from "@/components/QuestionCard";
import {
  DEFAULT_UNIVERSITY,
  questions,
  resonanceStatements,
} from "@/lib/questions";
import { ONBOARDING_STORAGE_KEY } from "@/lib/onboarding";
import type { CrisisResource } from "@/lib/safety";
import { createBrowserSupabaseClient } from "@/lib/supabase";

type Stage =
  | "checking"
  | "drama"
  | "intro"
  | "resonance"
  | "detour"
  | "question"
  | "signup";
type ChoiceDirection = 1 | -1;
type StageTransition = "default" | "page";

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

const stageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    x: 0,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: (transitionMode: StageTransition) =>
    transitionMode === "page"
      ? {
          opacity: 0,
          x: -20,
          transition: {
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        }
      : {
          opacity: 0,
          y: -8,
          transition: {
            duration: 0.25,
            ease: [0.32, 0, 0.67, 0] as const,
          },
        },
};

export function OnboardingFlow() {
  const router = useRouter();
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);
  const firstQuestion = useMemo(
    () => ({
      sequenceOrder: questions[0].sequence_order,
      body: questions[0].body,
    }),
    [],
  );
  const [stage, setStage] = useState<Stage>("checking");
  const [stageTransition, setStageTransition] = useState<StageTransition>("default");
  const [statementIndex, setStatementIndex] = useState(0);
  const [notReallyCount, setNotReallyCount] = useState(0);
  const [direction, setDirection] = useState<ChoiceDirection>(1);
  const [accentFlashKey, setAccentFlashKey] = useState(0);
  const [answerBody, setAnswerBody] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isCrisisResponse, setIsCrisisResponse] = useState(false);
  const [crisisResources, setCrisisResources] = useState<CrisisResource[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isReflecting, setIsReflecting] = useState(false);
  const [isSendingLink, setIsSendingLink] = useState(false);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) {
        return;
      }

      if (session) {
        router.replace("/home");
        return;
      }

      setStage("drama");
    };

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        router.replace("/home");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, supabase]);

  useEffect(() => {
    if (stageTransition !== "page") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setStageTransition("default");
    }, 360);

    return () => window.clearTimeout(timeoutId);
  }, [stageTransition]);

  const goToStage = (nextStage: Exclude<Stage, "checking">, transition: StageTransition = "default") => {
    setError("");
    setInfo("");
    setStageTransition(transition);
    setStage(nextStage);
  };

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
      goToStage(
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
    setIsCrisisResponse(false);
    setCrisisResources([]);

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

      const payload = (await response.json()) as {
        response?: string;
        crisis?: boolean;
        resources?: CrisisResource[];
        error?: string;
      };

      if (!response.ok || !payload.response) {
        throw new Error(payload.error ?? "Unable to reflect on your answer right now.");
      }

      setAiResponse(payload.response);
      setIsCrisisResponse(Boolean(payload.crisis));
      setCrisisResources(payload.resources ?? []);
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

      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        "/welcome",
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

      setInfo("Magic link sent. Open it, and Ember will bring you straight back.");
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

  return (
    <div className="landing-flow">
      <div className="landing-flow-inner">
        <AnimatePresence mode="wait" initial={false} custom={stageTransition}>
          {stage === "checking" ? (
            <motion.section
              key="checking"
              className="flex min-h-[100svh] w-full flex-1 items-center justify-center px-5 py-6 sm:px-8 lg:px-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <p className="serif-display text-[0.92rem] uppercase tracking-[0.48em] text-[rgba(200,169,110,0.82)]">
                ember
              </p>
            </motion.section>
          ) : null}

          {stage === "drama" ? (
            <motion.section
              key="drama"
              className="flex min-h-[100svh] w-full flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8 lg:px-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0 }}
                className="serif-display text-[0.88rem] uppercase tracking-[0.52em] text-[var(--accent)]"
              >
                ember
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="serif-display mt-8 max-w-[9ch] text-balance text-[2.8rem] italic leading-[0.96] text-[var(--text-secondary)] sm:max-w-none sm:text-[4rem] lg:text-[5rem]"
              >
                a spark of becoming.
              </motion.p>
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.2 }}
                whileTap={{ scale: 0.97 }}
                className="ui-button mt-12 rounded-full px-8 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                onClick={() => goToStage("intro", "page")}
              >
                Begin
              </motion.button>
            </motion.section>
          ) : null}

          {stage === "intro" ? (
            <motion.section
              key="intro"
              className="flex min-h-[100svh] w-full flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8 lg:px-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <div className="max-w-[860px]">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0 }}
                  className="serif-display text-balance text-[2.4rem] leading-[0.98] text-[var(--text-primary)] sm:text-[3.4rem] lg:text-[4.3rem]"
                >
                  One question a day.
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.18 }}
                  className="serif-display mt-5 text-balance text-[2rem] leading-[1] text-[var(--text-primary)] sm:text-[2.75rem] lg:text-[3.6rem]"
                >
                  Answer honestly. See how others answered too -- anonymously.
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.36 }}
                  className="mx-auto mt-7 max-w-[34ch] text-[0.76rem] uppercase tracking-[0.22em] text-[var(--text-muted)]"
                >
                  No profiles. No pressure. Just people figuring it out.
                </motion.p>
              </div>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.56 }}
                whileTap={{ scale: 0.97 }}
                className="ui-button mt-12 rounded-full px-8 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                onClick={() => goToStage("resonance")}
              >
                I&apos;m ready.
              </motion.button>
            </motion.section>
          ) : null}

          {stage === "resonance" ? (
            <motion.section
              key="resonance"
              className="mx-auto flex min-h-[100svh] w-full max-w-[760px] flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <section className="flex min-h-0 flex-1 flex-col">
                <TopBar counter={`${statementIndex + 1} / ${resonanceStatements.length}`} />

                <div className="flex flex-1 flex-col justify-between overflow-hidden py-8 sm:py-10">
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
                        <p className="serif-display mx-auto max-w-[11ch] text-center text-[2.8rem] leading-[1.02] text-[var(--text-primary)] sm:text-[3.6rem] lg:text-[4.5rem]">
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
            </motion.section>
          ) : null}

          {stage === "detour" ? (
            <motion.section
              key="detour"
              className="mx-auto flex min-h-[100svh] w-full max-w-[760px] flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <div className="flex flex-1 flex-col">
                <TopBar secondaryLabel="a small note" />
                <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center">
                  <p className="serif-display max-w-[12ch] text-[2.45rem] leading-[1.03] text-[var(--text-primary)] sm:text-[3rem] lg:text-[3.6rem]">
                    Maybe you&apos;re further along than most. The questions are still
                    worth asking.
                  </p>
                  <button
                    type="button"
                    className="ui-button rounded-full px-6 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
                    onClick={() => goToStage("question")}
                  >
                    Keep going
                  </button>
                </div>
              </div>
            </motion.section>
          ) : null}

          {stage === "question" ? (
            <motion.section
              key="question"
              className="mx-auto flex min-h-[100svh] w-full max-w-[760px] flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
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
                      <AIResponse
                        response={aiResponse}
                        crisis={isCrisisResponse}
                        resources={crisisResources}
                      />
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
                            goToStage("signup");
                          }}
                        >
                          Keep going
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </motion.section>
          ) : null}

          {stage === "signup" ? (
            <motion.section
              key="signup"
              className="mx-auto flex min-h-[100svh] w-full max-w-[760px] flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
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
            </motion.section>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
