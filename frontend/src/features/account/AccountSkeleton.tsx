export function AccountSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading customer account"
      className="container-site py-10 sm:py-14"
    >
      <div className="space-y-3 border-b border-line pb-6">
        <div className="h-3 w-32 animate-pulse rounded bg-muted" />
        <div className="h-9 w-64 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="h-64 animate-pulse rounded-card border border-line bg-raised p-4" />
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((key) => (
              <div
                key={key}
                className="h-28 animate-pulse rounded-card border border-line bg-raised p-5"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-card border border-line bg-raised p-6" />
        </div>
      </div>
    </section>
  );
}
