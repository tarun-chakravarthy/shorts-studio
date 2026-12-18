/** Shown while a page's data loads. Shapes roughly match the page so nothing jumps. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-4">
      <div className="h-10 w-64 rounded-md bg-card" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-card" />)}
      </div>
      <div className="h-64 rounded-xl bg-card" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
