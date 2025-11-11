import { z } from 'zod'
import { gqlClient, handleGql } from '@/lib/graphql-client'
import { getSdk } from '@/graphql/generated'

const sdk = getSdk(gqlClient)

const StatsDto = z.object({
  totalUsers: z.number().nonnegative(),
  revenue: z.number(),
})
export type Stats = z.infer<typeof StatsDto>

export async function fetchAnalytics(): Promise<Stats> {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_INLINE_MOCKS !== 'false') {
    return StatsDto.parse({ totalUsers: 1234, revenue: 98765 })
  }
  const data = await handleGql(() => sdk.GetAnalytics())
  return StatsDto.parse(data.stats)
}
