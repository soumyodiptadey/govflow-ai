import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Loader2, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function completeAuth() {
      const errParam = searchParams.get('error') || searchParams.get('error_description');
      if (errParam) {
        if (active) setError(errParam);
        return;
      }

      if (!supabase) {
        if (active) setError('Supabase client is not configured.');
        return;
      }

      const tokenHash = searchParams.get('token_hash');
      const type = (searchParams.get('type') as 'magiclink' | 'email' | null) ?? 'magiclink';
      const next = searchParams.get('next') || '/dashboard';
      const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

      if (tokenHash) {
        const { error: verifyErr } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type,
        });
        if (verifyErr) {
          if (active) setError(verifyErr.message);
          return;
        }
        if (active) navigate(safeNext, { replace: true });
        return;
      }

      const code = searchParams.get('code');
      if (code) {
        const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeErr) {
          if (active) setError(exchangeErr.message);
          return;
        }
        if (active) navigate(safeNext, { replace: true });
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        if (active) navigate(safeNext, { replace: true });
      } else if (active) {
        setError('Authentication session was not found. Please try signing in again.');
      }
    }

    void completeAuth();
    return () => {
      active = false;
    };
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen bg-[#F5F7F8] dark:bg-[#202729] flex items-center justify-center p-4">
      <div className="civic-card w-full max-w-md p-7 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl btn-teal mx-auto flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" aria-hidden="true" />
        </div>
        {error ? (
          <>
            <h1 className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
              Sign-in could not be completed
            </h1>
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#C83E3E]/15 border border-[#FAD4D4] dark:border-[#7F2929] text-xs text-[#C83E3E] dark:text-[#F48484] flex items-start gap-2 text-left">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <Link
              to="/"
              className="btn-teal inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-semibold"
            >
              Return to GovFlow Ai
            </Link>
          </>
        ) : (
          <>
            <h1 className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
              Completing secure sign-in…
            </h1>
            <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6] inline-flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#20B8A9]" aria-hidden="true" />
              <span>Syncing your verified account with the database.</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
