import { z } from 'zod'

export const UserDto = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['admin', 'user']),
})
export type User = z.infer<typeof UserDto>

export const AuthTokensDto = z.object({
  accessToken: z.string().min(10),
  expiresIn: z.number().int().positive(),
})
export type AuthTokens = z.infer<typeof AuthTokensDto>
