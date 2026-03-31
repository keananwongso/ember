"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const ONBOARDING_STORAGE_KEY = "ember:onboarding-draft";

type DraftPayload = {
  answerBody: string;
  aiResponse?: string;
  questionSequence?: number;
};

export function OnboardingDraftSync() {
  const router = useRouter();
  const hasRunRef = useRef(false);
  const [status, setStatus] = useState<"idle" | "syncing" | "error">("idle");

  useEffect(() => {
    if (hasRunRef.current) {
      return;
    }

    hasRunRef.current = true;

    const rawDraft = localStorage.getItem(ONBOARDING_STORAGE_KEY);

    if (!rawDraft) {
      return;
    }

    const syncDraft = async () => {
      setStatus("syncing");

      try {
        const draft = JSON.parse(rawDraft) as DraftPayload;

        if (!draft.answerBody?.trim()) {
          localStorage.removeItem(ONBOARDING_STORAGE_KEY);
          setStatus("idle");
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
          const shouldDiscard =
            payload.error?.includes("already been answered") ||
            payload.error?.includes("No questions remain");

          if (shouldDiscard) {
            localStorage.removeItem(ONBOARDING_STORAGE_KEY);
            router.refresh();
            setStatus("idle");
            return;
          }

          throw new Error(payload.error ?? "Unable to save your first answer yet.");
        }

        localStorage.removeItem(ONBOARDING_STORAGE_KEY);
        router.refresh();
        setStatus("idle");
      } catch {
        setStatus("error");
      }
    };

    void syncDraft();
  }, [router]);

  if (status === "idle") {
    return null;
  }

  return (
    <div className="surface-card mb-5 rounded-[24px] px-4 py-4">
      <p className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">
        {status === "syncing"
          ? "Saving the answer you started with..."
          : "Your first answer is still waiting to be saved."}
      </p>
    </div>
  );
}
