import { http, HttpResponse, graphql } from 'msw';

// Auth mocks
const USERS = [
  {
    id: '1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    role: 'admin' as const,
    password: 'password123',
  },
];
let tokenFor: Record<string, string> = {};

function rnd() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = (await request.json()) as any;
    const user = USERS.find(
      (u) => u.email === email && u.password === password
    );
    if (!user)
      return HttpResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    const t = rnd();
    tokenFor[user.id] = t;
    return HttpResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      tokens: { accessToken: t, expiresIn: 300 },
    });
  }),

  http.post('/api/auth/refresh', async () => {
    // Return a new token for the first user
    const user = USERS[0];
    if (!user)
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const t = rnd();
    tokenFor[user.id] = t;
    return HttpResponse.json({ accessToken: t, expiresIn: 300 });
  }),

  http.get('/api/auth/me', async () => {
    const u = USERS[0];
    if (!u)
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    return HttpResponse.json({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
    });
  }),

  // Users
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.toLowerCase() ?? '';
    const rows = [
      {
        id: '1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        role: 'admin',
      },
      {
        id: '2',
        name: 'Linus Torvalds',
        email: 'linus@example.com',
        role: 'user',
      },
      {
        id: '3',
        name: 'Grace Hopper',
        email: 'grace@example.com',
        role: 'user',
      },
    ].filter((u) => u.name.toLowerCase().includes(q));
    return HttpResponse.json(rows);
  }),

  http.patch('/api/users/:id', async ({ params, request }) => {
    const body = (await request.json()) as any;
    return HttpResponse.json({
      id: String(params['id']),
      name: body.name ?? 'User',
      email: 'mock@example.com',
      role: body.role ?? 'user',
    });
  }),

  // GraphQL
  graphql.query('GetAnalytics', () => {
    return HttpResponse.json({
      data: { stats: { totalUsers: 1234, revenue: 98765 } },
    });
  }),
];
