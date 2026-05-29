import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let timeoutId;

    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error_description') || params.get('error');
    if (oauthError) {
      setError(decodeURIComponent(oauthError.replace(/\+/g, ' ')));
      return undefined;
    }

    const finish = (session) => {
      if (cancelled) return;
      if (session) {
        navigate('/dashboard', { replace: true });
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      finish(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        finish(session);
      }
    });

    timeoutId = window.setTimeout(() => {
      if (!cancelled) {
        setError('Sign in timed out. Please try again.');
      }
    }, 15000);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [navigate]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="card w-full max-w-md text-center">
          <h1 className="text-xl font-bold text-slate-900">Sign in failed</h1>
          <p className="mt-3 text-sm text-slate-600">{error}</p>
          <Link to="/auth" className="btn-primary mt-6 inline-block">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="card w-full max-w-md text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        <h1 className="text-xl font-bold text-slate-900">Completing sign in…</h1>
        <p className="mt-2 text-sm text-slate-600">You will be redirected to your dashboard.</p>
      </div>
    </div>
  );
}
