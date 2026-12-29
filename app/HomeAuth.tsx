'use client';

import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

export default function HomeAuth({ footer = false }: { footer?: boolean }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let revision = 0;
    const supabase = createSupabaseBrowserClient();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        revision += 1;
        if (active) setStatus(session?.user ? 'signed-in' : 'signed-out');
      }
    );

    const initialRevision = revision;
    supabase.auth.getUser().then(({ data, error }) => {
      if (active && revision === initialRevision) {
        setStatus(!error && data.user ? 'signed-in' : 'signed-out');
      }
    }).catch(() => {
      if (active && revision === initialRevision) setStatus('signed-out');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        setError('Could not log out. Please try again.');
      } else {
        setStatus('signed-out');
        window.location.assign('/');
      }
    } catch {
      setError('Could not log out. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={footer ? 'footer-auth' : 'nav-auth'}
      style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
    >
      {status === 'loading' ? (
        <span aria-live="polite">Checking login…</span>
      ) : status === 'signed-in' ? (
        <>
          <span aria-label="Signed in">Account</span>
          <button type="button" className={footer ? undefined : 'secondary'} onClick={signOut} disabled={busy}>
            {busy ? 'Logging out…' : 'Log out'}
          </button>
        </>
      ) : (
        <>
          <a href="/login" className={footer ? undefined : 'secondary'}>Log in</a>
          <a href="/signup" className={footer ? undefined : 'nav-cta'}>
            Sign up{!footer && <span aria-hidden="true"> ↗</span>}
          </a>
        </>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
