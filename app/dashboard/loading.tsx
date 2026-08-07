export default function DashboardLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-pulse">
      {/* Title skeleton */}
      <div className="h-8 w-48 bg-[#F5F5F5] rounded mb-8" />

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-[#F0F0F0] rounded-xl">
            {i === 4 && (
              <div className="h-1 w-full rounded-b-xl bg-gradient-to-r from-[#4CAF50] to-[#81C784]" />
            )}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <div className="lg:col-span-2 h-80 bg-[#F0F0F0] rounded-xl" />
        <div className="h-80 bg-[#F0F0F0] rounded-xl" />
      </div>

      {/* Table */}
      <div className="h-64 bg-[#F0F0F0] rounded-xl" />
    </div>
  );
}
