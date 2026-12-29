'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setSuccess(false);
    setUnconfirmed(false);

    try {
      const supabase = createSupabaseBrowserClient();

      const { error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

      if (error) {
        if (
          error.code === 'email_not_confirmed' ||
          error.message
            .toLowerCase()
            .includes('email not confirmed')
        ) {
          setUnconfirmed(true);
          setMessage(
            'Please confirm your email before signing in. You can resend the confirmation email below.'
          );
        } else {
          setMessage(error.message);
        }

        return;
      }

      setSuccess(true);
      setMessage('Login successful. Redirecting...');

      window.location.href = '/';
    } catch {
      setMessage('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function resendConfirmation() {
    if (!email.trim()) {
      setMessage('Please enter your email address.');
      return;
    }

    setResending(true);
    setMessage('');
    setSuccess(false);

    try {
      const supabase = createSupabaseBrowserClient();

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo:
            `${window.location.origin}/login`
        }
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setSuccess(true);
      setMessage(
        'Confirmation email requested. Check your inbox and spam folder. After confirming, return here and sign in.'
      );
    } catch {
      setMessage(
        'Could not request confirmation email. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <main
      className="site-shell container"
      style={{
        paddingTop: 70,
        paddingBottom: 80
      }}
    >
      <div className="section-head">
        <div>
          <div className="section-kicker">
            AVENTIQ ACCOUNT
          </div>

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
          gap: 18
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
            placeholder="you@example.com"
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
            placeholder="Enter your password"
          />
        </label>

        <button
          className="primary"
          type="submit"
          disabled={loading || resending}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        {message && (
          <p
            role={success ? 'status' : 'alert'}
            style={{
              lineHeight: 1.6,
              color: success ? '#16a34a' : '#dc2626'
            }}
          >
            {message}
          </p>
        )}

        {unconfirmed && (
          <button
            className="secondary"
            type="button"
            onClick={resendConfirmation}
            disabled={resending || loading}
          >
            {resending
              ? 'Requesting email...'
              : 'Resend confirmation email'}
          </button>
        )}

        <p
          style={{
            fontSize: 13,
            opacity: 0.7,
            lineHeight: 1.6
          }}
        >
          Check your spam folder if you cannot find
          the confirmation email.
        </p>
      </form>
    </main>
  );
}
