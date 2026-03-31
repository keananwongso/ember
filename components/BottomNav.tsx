"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/home", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/question", label: "Question" },
  { href: "/threads", label: "Threads" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
      <div className="mx-auto flex w-full max-w-[var(--shell-max)] justify-center lg:justify-end">
        <div className="bottom-nav-glow w-full max-w-[var(--content-max)] rounded-[28px] border border-[rgba(42,37,32,0.95)] bg-[rgba(17,16,9,0.9)] px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            {navItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex-1 rounded-full px-3 py-2 text-center text-[0.68rem] uppercase tracking-[0.24em] transition ${
                    active
                      ? "bg-[rgba(200,169,110,0.14)] text-[var(--accent)]"
                      : "text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.03)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
