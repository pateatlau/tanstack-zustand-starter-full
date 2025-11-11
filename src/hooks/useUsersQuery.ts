import { useEffect, useMemo, useState } from 'react';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { fetchUsers, type User } from '@/api/users.api';
import type { AppError } from '@/types/error';

export function useUsersQuery(
  filter: string
): UseQueryResult<User[], AppError> {
  const debounced = useDebounced(filter, 300);
  return useQuery<User[], AppError, User[]>({
    queryKey: ['users', debounced] as const,
    queryFn: ({ signal }) => fetchUsers(debounced, signal),
  });
}

function useDebounced<T>(value: T, delay = 300): T {
  const [v, setV] = useState<T>(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return useMemo(() => v, [v]);
}
