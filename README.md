# TanStack Query v5 + Zustand v5 + React 19 Starter (Secure, Jest)

This starter is production-hardened and runs out of the box with inline dev mocks (no backend required).

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:5173

### Dev Sign-in
- Email: `ada@example.com`
- Password: `password123`

## Tests
```bash
npm test
npm run test:coverage
```

## Build
```bash
npm run build
npm run preview
```

## Notes
- Access tokens are **not persisted**; only `user` and `isAuthenticated` are stored (Zustand).
- Axios attaches `Authorization` only for **same-origin** requests; CSRF headers pre-wired.
- GraphQL client implements **single-flight** token refresh.
- Inline mocks are used in dev; Jest uses MSW (node) for tests.
- GraphQL Codegen scripts included; a minimal `generated.ts` is checked-in for immediate runs.
