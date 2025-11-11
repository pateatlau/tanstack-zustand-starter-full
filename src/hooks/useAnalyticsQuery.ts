import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { fetchAnalytics, type Stats } from '@/api/analytics.api'
import type { AppError } from '@/types/error'

export function useAnalyticsQuery(): UseQueryResult<Stats, AppError> {
  return useQuery<Stats, AppError>({
    queryKey: ['analytics'] as const,
    queryFn: fetchAnalytics,
    staleTime: 5 * 60_000,
  })
}
