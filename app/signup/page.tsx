
'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const supabase = createSupabaseBrowserClient();

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name }
        }
      });

      if (error) throw error;

      setMessage(
        'Account created! Check your email and confirm your address before signing in.'
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Signup failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="site-shell container" style={{ paddingTop: 60, paddingBottom: 80 }}>
      <div className="section-head">
        <div>
          <div className="section-kicker">JOIN AVENTIQ</div>
          <h1>Create your account</h1>
        </div>
        <p>Join the AventIQ student community.</p>
      </div>

      <form
        onSubmit={handleSignup}
        style={{ maxWidth: 450, margin: '35px auto', display: 'grid', gap: 18 }}
      >
        <label>
          Full name
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
          />
        </label>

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
            minLength={8}
            autoComplete="new-password"
          />
        </label>

        <button className="primary" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        {message && <p role="status">{message}</p>}

        <p>
          Already registered? <a href="/login">Sign in</a>
        </p>
      </form>
    </main>
  );
}
