import { useState } from 'react';
import { z } from 'zod';
import { login } from '@/api/auth.api';
import { useAuthStore } from '@/store/useAuthStore';
import { isAppError } from '@/types/error';
import { useNavigate } from 'react-router';

const FormDto = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function LoginPage() {
  const [email, setEmail] = useState('ada@example.com');
  const [password, setPassword] = useState('password123');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const parsed = FormDto.parse({ email, password });
      const { user, tokens } = await login(parsed);
      setSession(user, tokens);
      navigate('/', { replace: true });
    } catch (e) {
      setError(isAppError(e) ? e.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-24 p-6 border rounded-xl bg-white shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Sign in</h2>
      <form
        onSubmit={onSubmit}
        className="grid gap-4"
      >
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            type="password"
            className="w-full border rounded px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          disabled={submitting}
          className="px-4 py-2 rounded bg-green-500 text-white disabled:opacity-70"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
