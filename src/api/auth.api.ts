import { z } from 'zod';
import { http } from '@/lib/http';
import {
  AuthTokensDto,
  UserDto,
  type AuthTokens,
  type User,
} from '@/types/auth';

const LoginInputDto = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginInput = z.infer<typeof LoginInputDto>;

const LoginResponseDto = z.object({
  user: UserDto,
  tokens: AuthTokensDto,
});

const MOCK_USER = {
  id: '1',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  role: 'admin' as const,
};
const MOCK_PASS = 'password123';

// Use Vite's env in the browser/dev server instead of Node's `process.env`.
function isDevMode() {
  const envFlag =
    typeof import.meta !== 'undefined' &&
    (import.meta.env?.DEV ||
      import.meta.env?.MODE === 'test' ||
      import.meta.env?.MODE === 'development');

  let hostCheck = false;
  try {
    // If running in the browser on localhost/127.0.0.1 we consider it dev
    hostCheck =
      typeof window !== 'undefined' &&
      Boolean(
        window.location &&
          /(^localhost$|^127\.|::1)/.test(window.location.hostname)
      );
  } catch (e) {
    hostCheck = false;
  }

  const val = Boolean(envFlag || hostCheck);
  // Debug: helpful during local dev to confirm which path is used
  // eslint-disable-next-line no-console
  console.debug('[auth.api] isDevMode ->', val, {
    envFlag: Boolean(envFlag),
    hostCheck,
  });
  return val;
}

export async function login(
  input: LoginInput
): Promise<{ user: User; tokens: AuthTokens }> {
  const parsed = LoginInputDto.parse(input);
  // Debug: log attempt
  // eslint-disable-next-line no-console
  console.debug('[auth.api] dev login attempt for', parsed.email);
  if (parsed.email === MOCK_USER.email && parsed.password === MOCK_PASS) {
    // eslint-disable-next-line no-console
    console.debug('[auth.api] dev login success', parsed.email);
    return LoginResponseDto.parse({
      user: MOCK_USER,
      tokens: { accessToken: 'dev-token', expiresIn: 300 },
    });
  }
  // eslint-disable-next-line no-console
  console.debug('[auth.api] dev login failed', parsed.email);
  throw { status: 401, message: 'Invalid credentials' };

  // eslint-disable-next-line no-console
  console.debug('[auth.api] performing network login POST /auth/login');
  const { data } = await http.post('/auth/login', parsed);
  return LoginResponseDto.parse(data);
}

export async function logout(): Promise<void> {
  if (isDevMode()) return;
  await http.post('/auth/logout');
}

export async function refresh(): Promise<AuthTokens> {
  if (isDevMode()) {
    return AuthTokensDto.parse({ accessToken: 'dev-token', expiresIn: 300 });
  }
  const { data } = await http.post('/auth/refresh');
  return AuthTokensDto.parse(data);
}

export async function fetchMe(): Promise<User> {
  if (isDevMode()) {
    return UserDto.parse(MOCK_USER);
  }
  const { data } = await http.get('/auth/me');
  return UserDto.parse(data);
}
