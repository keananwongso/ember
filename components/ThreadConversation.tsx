"use client";

import { useState } from "react";

import type { ThreadDetail } from "@/lib/types";

function formatStamp(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function ThreadConversation({
  threadId,
  initialThread,
}: {
  threadId: string;
  initialThread: ThreadDetail;
}) {
  const [thread, setThread] = useState(initialThread);
  const [messageBody, setMessageBody] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);

  const sendMessage = async () => {
    setError("");
    setIsSending(true);

    try {
      const response = await fetch(`/api/threads/${threadId}/messages`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          body: messageBody,
        }),
      });

      const payload = (await response.json()) as {
        message?: ThreadDetail["messages"][number];
        error?: string;
      };

      if (!response.ok || !payload.message) {
        throw new Error(payload.error ?? "Unable to send the message.");
      }

      setThread((current) => ({
        ...current,
        messages: [...current.messages, payload.message!],
      }));
      setMessageBody("");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to send the message.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const reportMessage = async (messageId: string) => {
    setError("");
    setActiveReportId(messageId);

    try {
      const response = await fetch(`/api/thread-messages/${messageId}/report`, {
        method: "POST",
      });

      const payload = (await response.json()) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to report this message.");
      }

      setThread((current) => ({
        ...current,
        messages: current.messages.filter((message) => message.id !== messageId),
      }));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to report this message.",
      );
    } finally {
      setActiveReportId(null);
    }
  };

  const reveal = async () => {
    setError("");
    setIsRevealing(true);

    try {
      const response = await fetch(`/api/threads/${threadId}/reveal`, {
        method: "POST",
      });

      const payload = (await response.json()) as {
        thread?: ThreadDetail;
        error?: string;
      };

      if (!response.ok || !payload.thread) {
        throw new Error(payload.error ?? "Unable to reveal yourself.");
      }

      setThread(payload.thread);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to reveal yourself.",
      );
    } finally {
      setIsRevealing(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="surface-card rounded-[30px] px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
          The answer that sparked this
        </p>
        <p className="serif-display mt-4 text-[1.45rem] leading-9 text-[var(--text-primary)]">
          {thread.answerSnippet}
        </p>
      </section>

      {thread.revealState === "revealed" ? (
        <section className="surface-card rounded-[26px] px-4 py-4">
          <p className="text-[0.74rem] leading-6 text-[var(--text-secondary)]">
            Both of you stepped out of the dark. You&apos;re speaking with{" "}
            <span className="text-[var(--accent)]">
              {thread.revealedName ?? "someone"}
            </span>
            .
          </p>
        </section>
      ) : thread.revealState === "requested" ? (
        <section className="surface-card rounded-[26px] px-4 py-4">
          <p className="text-[0.74rem] leading-6 text-[var(--text-secondary)]">
            One of you has asked to reveal. The names stay hidden until both say yes.
          </p>
        </section>
      ) : null}

      <section className="surface-card rounded-[32px] px-4 py-4">
        <div className="space-y-3">
          {thread.messages.length === 0 ? (
            <p className="text-[0.74rem] leading-6 text-[var(--text-secondary)]">
              No messages yet. Begin with what kept pulling you back to this answer.
            </p>
          ) : (
            thread.messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[85%] rounded-[24px] px-4 py-3 ${
                  message.isMine
                    ? "ml-auto bg-[rgba(200,169,110,0.14)] text-[var(--text-primary)]"
                    : "border border-[rgba(42,37,32,0.9)] bg-[rgba(255,255,255,0.02)] text-[var(--text-secondary)]"
                }`}
              >
                <p className="text-[0.76rem] leading-6">{message.body}</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-[0.58rem] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                    {formatStamp(message.createdAt)}
                  </p>
                  {!message.isMine ? (
                    <button
                      type="button"
                      className="text-[0.58rem] uppercase tracking-[0.22em] text-[var(--text-muted)] transition hover:text-[var(--accent)]"
                      onClick={() => reportMessage(message.id)}
                      disabled={activeReportId === message.id}
                    >
                      {activeReportId === message.id ? "Holding..." : "Report"}
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="surface-card rounded-[30px] px-5 py-5">
        <div className="space-y-4">
          <textarea
            value={messageBody}
            onChange={(event) => setMessageBody(event.target.value)}
            placeholder="Say what kept coming back."
            className="ui-field min-h-[130px] rounded-[24px] px-4 py-4 text-[0.8rem] leading-7"
          />

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="ui-button rounded-full px-4 py-3 text-[0.7rem] uppercase tracking-[0.22em]"
              onClick={sendMessage}
              disabled={!messageBody.trim() || isSending}
            >
              {isSending ? "Sending..." : "Send"}
            </button>
            <button
              type="button"
              className="ui-button ui-button-ghost rounded-full px-4 py-3 text-[0.7rem] uppercase tracking-[0.22em]"
              onClick={reveal}
              disabled={isRevealing || thread.revealState === "revealed"}
            >
              {thread.revealState === "revealed"
                ? "Already revealed"
                : isRevealing
                  ? "Holding..."
                  : "Reveal yourself"}
            </button>
          </div>

          {error ? <p className="text-[0.72rem] text-[var(--danger)]">{error}</p> : null}
        </div>
      </section>
    </div>
  );
}
