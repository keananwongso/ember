import Link from "next/link";

import type { ThreadPreviewItem } from "@/lib/types";

function formatStamp(dateString: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}

export function ThreadPreview({ thread }: { thread: ThreadPreviewItem }) {
  return (
    <Link
      href={`/threads/${thread.id}`}
      className="surface-card block rounded-[28px] px-5 py-5 transition hover:border-[rgba(200,169,110,0.4)]"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[0.62rem] uppercase tracking-[0.24em] text-[var(--text-muted)]">
          {thread.revealState === "revealed"
            ? "Revealed"
            : thread.revealState === "requested"
              ? "A reveal is waiting"
              : "Still anonymous"}
        </span>
        <span className="text-[0.62rem] uppercase tracking-[0.24em] text-[var(--text-muted)]">
          {formatStamp(thread.lastMessageAt)}
        </span>
      </div>

      <p className="serif-display text-[1.35rem] leading-8 text-[var(--text-primary)]">
        {thread.answerSnippet}
      </p>

      <div className="mt-4 flex items-start justify-between gap-4">
        <p className="max-w-[24ch] text-[0.72rem] leading-6 text-[var(--text-secondary)]">
          {thread.lastMessage ?? "A quiet thread waiting for the first reply."}
        </p>
        {thread.hasUnread ? (
          <span className="mt-1 inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        ) : null}
      </div>
    </Link>
  );
}
