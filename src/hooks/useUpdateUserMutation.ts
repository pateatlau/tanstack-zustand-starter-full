import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { http } from '@/lib/http';
import { type User, UserDto } from '@/api/users.api';
import type { AppError } from '@/types/error';

const UpdateUserInput = z.object({
  id: z.string().min(1),
  name: z.string().min(1).optional(),
  role: z.enum(['admin', 'user']).optional(),
});
export type UpdateUserInput = z.infer<typeof UpdateUserInput>;

export function useUpdateUserMutation() {
  const qc = useQueryClient();

  return useMutation<User, AppError, UpdateUserInput, { previous: User[] }>({
    mutationFn: async (input) => {
      UpdateUserInput.parse(input);
      const { data } = await http.patch(`/users/${input.id}`, input);
      return UserDto.parse(data);
    },
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: ['users'] });
      const previous = qc.getQueryData<User[]>(['users']) ?? [];
      qc.setQueryData<User[]>(['users'], (old = []) =>
        old.map((u) =>
          u.id === input.id
            ? ({
                ...u,
                name: input.name ?? u.name,
                role: input.role ?? u.role,
              } as User)
            : u
        )
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(['users'], ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}
