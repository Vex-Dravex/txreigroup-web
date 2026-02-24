export default function FeedSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-6 px-4 py-6">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="animate-pulse space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="space-y-2">
                <div className="h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-2.5 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>

            <div className="relative h-[320px] overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>

            <div className="flex items-center gap-5 pt-1">
              <div className="h-5 w-10 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-5 w-10 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-5 w-10 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="ml-auto h-5 w-6 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
