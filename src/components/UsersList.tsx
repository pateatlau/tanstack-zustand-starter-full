import { useAppStore } from '@/store/useAppStore'
import { useUsersQuery } from '@/hooks/useUsersQuery'
import { useUpdateUserMutation } from '@/hooks/useUpdateUserMutation'
import { isAppError } from '@/types/error'

export function UsersList() {
  const filter = useAppStore((s) => s.filter)
  const setFilter = useAppStore((s) => s.setFilter)
  const { data, isFetching, isLoading, error } = useUsersQuery(filter)
  const updateUser = useUpdateUserMutation()

  if (error) {
    const message = isAppError(error) ? error.message : 'Unexpected error'
    return <p className="text-red-600">{message}</p>
  }
  if (isLoading) return <p>Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by name…"
          className="px-3 py-2 border rounded-lg w-72"
        />
        {isFetching && <span className="text-xs text-neutral-500">Refreshing…</span>}
      </div>
      <ul className="divide-y divide-neutral-200 rounded-lg border">
        {data!.map((u) => (
          <li key={u.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{u.name}</div>
              <div className="text-sm text-neutral-500">{u.email}</div>
            </div>
            <button
              className="px-3 py-1.5 rounded bg-brand-500 text-white"
              onClick={() => updateUser.mutate({ id: u.id, name: u.name + '!' })}
            >
              Punch Name
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
