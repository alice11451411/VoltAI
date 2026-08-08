export default function AnalyticsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#F5F5F5] animate-pulse" />
          <div className="space-y-2">
            <div className="h-8 w-48 rounded-lg bg-[#F5F5F5] animate-pulse" />
            <div className="h-4 w-72 rounded-lg bg-[#F5F5F5] animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-1 bg-[#F5F5F5] rounded-xl p-1">
          <div className="h-8 w-20 rounded-lg bg-white animate-pulse" />
          <div className="h-8 w-20 rounded-lg bg-[#F5F5F5] animate-pulse" />
          <div className="h-8 w-20 rounded-lg bg-[#F5F5F5] animate-pulse" />
          <div className="h-8 w-24 rounded-lg bg-[#F5F5F5] animate-pulse" />
        </div>
      </div>

      {/* Tab bar skeleton */}
      <div className="flex items-center gap-1 bg-[#F5F5F5] rounded-xl p-1 w-fit mb-8">
        <div className="h-8 w-24 rounded-lg bg-white animate-pulse" />
        <div className="h-8 w-24 rounded-lg bg-[#F5F5F5] animate-pulse" />
        <div className="h-8 w-32 rounded-lg bg-[#F5F5F5] animate-pulse" />
      </div>

      {/* Content area skeleton */}
      <div className="space-y-6">
        {/* 4 stat card placeholders */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="h-28 rounded-2xl bg-[#F5F5F5] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[#F5F5F5] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[#F5F5F5] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[#F5F5F5] animate-pulse" />
        </div>

        {/* Large chart placeholder */}
        <div className="h-80 rounded-2xl bg-[#F5F5F5] animate-pulse" />

        {/* Table placeholder */}
        <div className="rounded-2xl bg-[#F5F5F5] animate-pulse overflow-hidden">
          <div className="h-12 border-b border-[#E0E0E0]" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-full rounded bg-[#E0E0E0] animate-pulse" />
            <div className="h-4 w-3/4 rounded bg-[#E0E0E0] animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-[#E0E0E0] animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-[#E0E0E0] animate-pulse" />
            <div className="h-4 w-full rounded bg-[#E0E0E0] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
