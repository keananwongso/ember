"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AnswerCard } from "@/components/AnswerCard";
import type { FeedItem } from "@/lib/types";

export function DiscoverFeed({
  initialItems,
  initialHasMore,
}: {
  initialItems: FeedItem[];
  initialHasMore: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const toggleResonance = async (answerId: string, nextValue: boolean) => {
    setError("");
    setActiveId(answerId);

    try {
      const response = await fetch("/api/resonances", {
        method: nextValue ? "POST" : "DELETE",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ answerId }),
      });

      const payload = (await response.json()) as {
        resonanceCount?: number;
        hasResonated?: boolean;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update resonance.");
      }

      setItems((current) =>
        current.map((item) =>
          item.id === answerId
            ? {
                ...item,
                resonanceCount: payload.resonanceCount ?? item.resonanceCount,
                hasResonated: payload.hasResonated ?? nextValue,
              }
            : item,
        ),
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update resonance.",
      );
    } finally {
      setActiveId(null);
    }
  };

  const reportAnswer = async (answerId: string) => {
    setError("");
    setActiveId(answerId);

    try {
      const response = await fetch(`/api/answers/${answerId}/report`, {
        method: "POST",
      });
      const payload = (await response.json()) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to report this answer.");
      }

      setItems((current) => current.filter((item) => item.id !== answerId));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to report this answer.",
      );
    } finally {
      setActiveId(null);
    }
  };

  const startThread = async (answerId: string) => {
    setError("");
    setActiveId(answerId);

    try {
      const response = await fetch("/api/threads", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ answerId }),
      });

      const payload = (await response.json()) as { threadId?: string; error?: string };

      if (!response.ok || !payload.threadId) {
        throw new Error(payload.error ?? "Unable to open a thread.");
      }

      router.push(`/threads/${payload.threadId}`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to open a thread.");
    } finally {
      setActiveId(null);
    }
  };

  const loadMore = async () => {
    setError("");
    setIsLoadingMore(true);

    try {
      const response = await fetch(`/api/feed?limit=6&offset=${items.length}`);
      const payload = (await response.json()) as {
        items?: FeedItem[];
        hasMore?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.items) {
        throw new Error(payload.error ?? "Unable to load more answers.");
      }

      setItems((current) => [...current, ...payload.items!]);
      setHasMore(Boolean(payload.hasMore));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Unable to load more answers.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="surface-card rounded-[32px] px-5 py-5">
        <p className="serif-display text-[1.6rem] leading-8 text-[var(--text-primary)]">
          Be the first ember. Answer your question.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <AnswerCard
          key={item.id}
          item={item}
          isWorking={activeId === item.id}
          onToggleResonance={toggleResonance}
          onStartThread={startThread}
          onReport={reportAnswer}
        />
      ))}

      {error ? <p className="text-[0.72rem] text-[var(--danger)]">{error}</p> : null}

      {hasMore ? (
        <button
          type="button"
          className="ui-button w-full rounded-full px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em]"
          onClick={loadMore}
          disabled={isLoadingMore}
        >
          {isLoadingMore ? "Turning the page..." : "Load more"}
        </button>
      ) : null}
    </div>
  );
}
