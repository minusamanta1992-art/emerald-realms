'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Mail, Lock, User, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { MinecraftEdition } from '@/types';

type AuthMode = 'login' | 'register' | 'forgot';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [minecraftUsername, setMinecraftUsername] = useState('');
  const [edition, setEdition] = useState<MinecraftEdition>('Java Edition');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!supabase) {
      setError(
        'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        router.push('/profile');
        router.refresh();
      } else if (mode === 'register') {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              minecraft_username: minecraftUsername.trim(),
              edition,
            },
          },
        });
        if (signUpErr) throw signUpErr;
        setMessage(
          'Account created! Check your email for verification (if enabled) or sign in now.'
        );
        setMode('login');
      } else {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/profile`,
          }
        );
        if (resetErr) throw resetErr;
        setMessage('Password reset instructions have been sent to your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040a07] flex flex-col items-center justify-center px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:text-amber-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Emerald Realms
      </Link>

      <div className="w-full max-w-md rounded-2xl fantasy-panel gold-shimmer-border p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {mode === 'login' && 'Adventurer Sign In'}
            {mode === 'register' && 'Create Realm Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h1>
          <p className="mt-1 text-xs text-emerald-200/70">
            Track your Discord store invoices and save your Minecraft profile.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-black/40 p-1 border border-emerald-500/20">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
              mode === 'login'
                ? 'bg-emerald-500 text-black'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
              mode === 'register'
                ? 'bg-amber-400 text-black'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-emerald-500/30 bg-black/50 pl-10 pr-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/60" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-emerald-500/30 bg-black/50 pl-10 pr-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Minecraft Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/60" />
                  <input
                    type="text"
                    required
                    value={minecraftUsername}
                    onChange={(e) => setMinecraftUsername(e.target.value)}
                    placeholder="Your exact IGN"
                    className="w-full rounded-xl border border-emerald-500/30 bg-black/50 pl-10 pr-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Minecraft Edition
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Java Edition', 'Bedrock Edition'] as MinecraftEdition[]).map(
                    (ed) => (
                      <button
                        key={ed}
                        type="button"
                        onClick={() => setEdition(ed)}
                        className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                          edition === ed
                            ? 'border-emerald-400 bg-emerald-500/20 text-white'
                            : 'border-emerald-500/20 bg-black/40 text-emerald-200/70'
                        }`}
                      >
                        {ed}
                      </button>
                    )
                  )}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-3 text-xs font-extrabold uppercase tracking-wider text-black hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center">
          {mode !== 'forgot' ? (
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="text-xs text-emerald-300/70 hover:text-amber-300 cursor-pointer"
            >
              Forgot your password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-xs text-emerald-300/70 hover:text-amber-300 cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
