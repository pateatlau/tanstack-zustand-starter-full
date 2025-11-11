import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@/test-utils';
import { useUsersQuery } from '../useUsersQuery';
import { useUpdateUserMutation } from '../useUpdateUserMutation';
import { http as mswHttp, HttpResponse } from 'msw';
import { server } from '@/mocks/server';

describe('useUpdateUserMutation', () => {
  it('optimistically updates and rolls back on error', async () => {
    // Set test timeout to 10 seconds
    jest.setTimeout(10000);
    const qc = createTestQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );

    const users = renderHook(() => useUsersQuery(''), { wrapper });
    await waitFor(() => expect(users.result.current.isSuccess).toBe(true));
    const mutation = renderHook(() => useUpdateUserMutation(), { wrapper });

    const userId = users.result.current.data?.[0]?.id!;
    const original = users.result.current.data?.[0]?.name!;

    server.use(
      mswHttp.patch('/api/users/:id', () =>
        HttpResponse.json({ message: 'fail' }, { status: 500 })
      )
    );

    await act(async () => {
      try {
        await mutation.result.current.mutateAsync({
          id: userId,
          name: 'Changed',
        });
      } catch {}
    });

    const rolledBack = qc.getQueryData<any>(['users'])![0].name;
    expect(rolledBack).toBe(original);
  });
});
