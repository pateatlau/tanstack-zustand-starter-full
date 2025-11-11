/* Minimal hand-written generated types & SDK to avoid codegen step at bootstrap */
import type { GraphQLClient } from 'graphql-request'

export type GetAnalyticsQuery = {
  stats: { totalUsers: number; revenue: number }
}

export function getSdk(client: GraphQLClient) {
  return {
    async GetAnalytics(): Promise<GetAnalyticsQuery> {
      const query = `query GetAnalytics { stats { totalUsers revenue } }`
      const data = await client.request<{ stats: { totalUsers: number; revenue: number } }>(query)
      return data
    }
  }
}
