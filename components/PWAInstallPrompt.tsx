"use client";

import { useEffect, useState } from "react";

import {
  INSTALL_PROMPT_DISMISSED_STORAGE_KEY,
  INSTALL_PROMPT_PENDING_STORAGE_KEY,
} from "@/lib/onboarding";

type BrowserKind = "safari" | "chrome" | null;

type Step = {
  title: string;
  detail: string;
};

const SAFARI_STEPS: Step[] = [
  { title: "Share", detail: "Tap the share icon at the bottom of Safari." },
  { title: "Add to Home Screen", detail: "Scroll until you see Add to Home Screen." },
  { title: "Add", detail: "Tap Add, then open Ember from your home screen." },
];

const CHROME_STEPS: Step[] = [
  { title: "Three dots", detail: "Open the menu in the top right corner." },
  { title: "Add to Home screen", detail: "Choose Add to Home screen from the menu." },
  { title: "Add", detail: "Confirm Add, then launch Ember from your home screen." },
];

function detectBrowserKind() {
  if (typeof window === "undefined") {
    return null;
  }

  const ua = window.navigator.userAgent;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);

  if (!isMobile) {
    return null;
  }

  const isStandaloneDisplay = window.matchMedia("(display-mode: standalone)").matches;
  const isStandaloneNavigator =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  const isInstalled = isStandaloneDisplay || isStandaloneNavigator;

  if (isInstalled || window.matchMedia("(display-mode: standalone)").matches) {
    return null;
  }

  const isChrome = /Android/.test(ua) && /Chrome/i.test(ua) && !/Edg/i.test(ua);
  const isSafari =
    /iPhone|iPad|iPod/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/CriOS|FxiOS|EdgiOS/i.test(ua);

  if (isChrome) {
    return "chrome";
  }

  if (isSafari) {
    return "safari";
  }

  return null;
}

export function PWAInstallPrompt() {
  const [browserKind, setBrowserKind] = useState<BrowserKind>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shouldShow = localStorage.getItem(INSTALL_PROMPT_PENDING_STORAGE_KEY) === "1";
    const dismissed =
      localStorage.getItem(INSTALL_PROMPT_DISMISSED_STORAGE_KEY) === "1";
    const detectedBrowser = detectBrowserKind();

    if (!shouldShow || dismissed || !detectedBrowser) {
      return;
    }

    setBrowserKind(detectedBrowser);
    setOpen(true);
  }, []);

  if (!open || !browserKind) {
    return null;
  }

  const steps = browserKind === "safari" ? SAFARI_STEPS : CHROME_STEPS;

  return (
    <div className="fixed inset-x-0 bottom-[5.5rem] z-30 mx-auto w-full max-w-[388px] px-4">
      <section className="surface-card rounded-[28px] px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
          Install Ember
        </p>
        <h2 className="serif-display mt-3 text-[1.55rem] leading-8 text-[var(--text-primary)]">
          Ember works best from your home screen. Here&apos;s how to add it in 10
          seconds.
        </h2>

        <div className="mt-5 space-y-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-[22px] border border-[rgba(42,37,32,0.9)] bg-[rgba(255,255,255,0.02)] px-4 py-4"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[rgba(200,169,110,0.14)] text-[0.7rem] uppercase tracking-[0.2em] text-[var(--accent)]">
                  {index + 1}
                </span>
                <div>
                  <p className="text-[0.72rem] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    {step.title}
                  </p>
                  <p className="mt-1 text-[0.76rem] leading-6 text-[var(--text-secondary)]">
                    {step.detail}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="ui-button ui-button-ghost mt-5 w-full rounded-full px-4 py-3 text-[0.7rem] uppercase tracking-[0.22em]"
          onClick={() => {
            localStorage.setItem(INSTALL_PROMPT_DISMISSED_STORAGE_KEY, "1");
            localStorage.removeItem(INSTALL_PROMPT_PENDING_STORAGE_KEY);
            setOpen(false);
          }}
        >
          I&apos;ll do this later
        </button>
      </section>
    </div>
  );
}
