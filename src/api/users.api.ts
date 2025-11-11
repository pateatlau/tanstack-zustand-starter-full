import { z } from 'zod';
import { getValidated } from '@/lib/http';
import { MOCK_USERS } from '@/mocks/mockData';

export const UserDto = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
});
const UsersDto = z.array(UserDto);
export type User = z.infer<typeof UserDto>;

export async function fetchUsers(
  filter?: string,
  signal?: AbortSignal
): Promise<User[]> {
  const isTest = process.env['NODE_ENV'] === 'test';
  const isDev = process.env['NODE_ENV'] === 'development';

  if (isTest || isDev) {
    const f = (filter ?? '').toLowerCase();
    return UsersDto.parse(MOCK_USERS.filter((u: User) => u.name.toLowerCase().includes(f)));
  }
  const cfg = {
    ...(signal ? { signal } : {}),
    params: filter ? { q: filter } : undefined,
  };
  const raw = await getValidated('/users', UsersDto, cfg);
  return raw;
}