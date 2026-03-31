export default function Loading() {
  return (
    <main className="app-shell">
      <div className="shell-stage">
        <div className="shell-grid">
          <aside className="shell-rail">
            <div className="shell-rail-card warm-skeleton" />
          </aside>

          <div className="shell-column">
            <div className="space-y-4 px-5 py-6 md:px-8 lg:px-10 lg:py-10">
              <div className="warm-skeleton h-4 w-28 rounded-full" />
              <div className="warm-skeleton h-24 rounded-[28px]" />
              <div className="warm-skeleton h-36 rounded-[28px]" />
              <div className="warm-skeleton h-28 rounded-[28px]" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
