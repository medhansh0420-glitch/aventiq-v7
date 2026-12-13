
'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const supabase = createSupabaseBrowserClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      window.location.href = '/admin/mentors';
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Login failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="site-shell container" style={{ paddingTop: 70, paddingBottom: 80 }}>
      <div className="section-head">
        <div>
          <div className="section-kicker">AVENTIQ ACCOUNT</div>
          <h1>Welcome back</h1>
        </div>
        <p>Sign in to your AventIQ account.</p>
      </div>

      <form
        onSubmit={handleLogin}
        style={{
          maxWidth: 450,
          margin: '35px auto',
          display: 'grid',
          gap: 18,
        }}
      >
        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>

        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        {message && <p role="alert">{message}</p>}
      </form>
    </main>
  );
}
