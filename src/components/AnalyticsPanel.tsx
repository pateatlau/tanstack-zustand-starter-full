import { useAnalyticsQuery } from '@/hooks/useAnalyticsQuery'

export function AnalyticsPanel() {
  const { data, isLoading, error } = useAnalyticsQuery()
  if (error) return <p className="text-red-600">{error.message}</p>
  if (isLoading) return <p>Loading…</p>

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="p-4 rounded-xl border bg-white shadow-sm">
        <div className="text-sm text-neutral-500">Total users</div>
        <div className="text-3xl font-semibold">{data!.totalUsers}</div>
      </div>
      <div className="p-4 rounded-xl border bg-white shadow-sm">
        <div className="text-sm text-neutral-500">Revenue</div>
        <div className="text-3xl font-semibold">${data!.revenue.toLocaleString()}</div>
      </div>
    </div>
  )
}
