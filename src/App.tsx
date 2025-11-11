import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Link } from 'react-router';
import { UsersList } from './components/UsersList';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { useAppStore } from './store/useAppStore';
import { useAuthStore } from './store/useAuthStore';
import { fetchMe, logout } from './api/auth.api';
import LoginPage from './pages/Login';
import { ProtectedRoute } from './routes/ProtectedRoute';

function Shell({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen text-neutral-900 dark:text-neutral-100 bg-white dark:bg-neutral-900">
        <header className="border-b border-neutral-200 dark:border-neutral-800 sticky top-0 bg-white/70 dark:bg-neutral-900/70 backdrop-blur">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <h1 className="text-lg font-semibold">
              <Link to="/">TanStack + Zustand Starter</Link>
            </h1>
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="px-3 py-1.5 rounded-lg border"
              >
                Users
              </Link>
              <Link
                to="/analytics"
                className="px-3 py-1.5 rounded-lg border"
              >
                Analytics
              </Link>
              <button
                className="px-3 py-1.5 rounded-lg border"
                onClick={toggleTheme}
              >
                Toggle theme
              </button>
              {isAuthenticated ? (
                <span className="text-sm">
                  Hi, {user?.name} <LogoutButton />
                </span>
              ) : (
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg bg-brand-500 text-white"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </div>
    </div>
  );
}

function LogoutButton() {
  const clear = useAuthStore((s) => s.clearSession);
  async function onLogout() {
    try {
      await logout();
    } finally {
      clear();
    }
  }
  return (
    <button
      className="ml-2 underline"
      onClick={onLogout}
    >
      Logout
    </button>
  );
}

function UsersPage() {
  return <UsersList />;
}
function AnalyticsPage() {
  return <AnalyticsPanel />;
}

// Opt in to upcoming React Router v7 behavior to wrap state updates in
// React.startTransition early. This removes the runtime warning and lets
// us opt into smoother transitions now. See:
// https://reactrouter.com/v6/upgrading/future#v7_starttransition
const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: (
        <Shell>
          <LoginPage />
        </Shell>
      ),
    },
    {
      path: '/',
      element: (
        <Shell>
          <ProtectedRoute>
            <UsersPage />
          </ProtectedRoute>
        </Shell>
      ),
    },
    {
      path: '/analytics',
      element: (
        <Shell>
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        </Shell>
      ),
    },
  ],
  {
    future: { v7_startTransition: true },
  } as any
);

export default function App() {
  useEffect(() => {
    fetchMe()
      .then((user) => {
        useAuthStore.setState({ user, isAuthenticated: true });
      })
      .catch(() => {});
  }, []);

  return <RouterProvider router={router} />;
}
