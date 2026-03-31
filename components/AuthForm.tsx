"use client";

import { useState } from "react";

import { DEFAULT_UNIVERSITY } from "@/lib/questions";
import { createBrowserSupabaseClient } from "@/lib/supabase";

export function AuthForm({ nextPath = "/home" }: { nextPath?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setInfo("");
    setIsSending(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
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

      setInfo("Magic link sent. Open it to step back into Ember.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to send the link.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="surface-card rounded-[32px] px-5 py-5">
      <div className="space-y-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          className="ui-field rounded-full px-4 py-3 text-[0.78rem]"
        />
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          type="email"
          className="ui-field rounded-full px-4 py-3 text-[0.78rem]"
        />
        <button
          type="button"
          className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
          onClick={handleSubmit}
          disabled={!email.trim() || isSending}
        >
          {isSending ? "Sending..." : "Send magic link"}
        </button>

        {error ? <p className="text-[0.72rem] text-[var(--danger)]">{error}</p> : null}
        {info ? (
          <p className="text-[0.72rem] leading-6 text-[var(--text-secondary)]">{info}</p>
        ) : null}
      </div>
    </section>
  );
}
