'use client';

import { useMemo, useState } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type AuthMode = 'signin' | 'signup' | 'magic';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();
  const supabase = useMemo(() => (typeof window !== 'undefined' ? createClient() : null), []);

  const handleEmailPasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (authMode === 'signup') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        const { data, error } = await supabase!.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;

        if (data.user && !data.session) {
          setMessage({
            type: 'success',
            text: 'Check your email to confirm your account!',
          });
        } else if (data.session) {
          router.push('/dashboard');
        }
      } else {
        const { data, error } = await supabase!.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          router.push('/dashboard');
        }
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'An error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase!.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      setMessage({
        type: 'success',
        text: 'Check your email for the magic link!',
      });
      setEmail('');
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'An error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="text-2xl font-semibold tracking-tight text-black">
            CleverTerm
          </Link>
          <p className="text-black/40 mt-2 text-sm">Don't sign in the dark</p>
        </div>

        {/* Auth Tabs */}
        <div className="flex rounded-full bg-black/5 p-1 mb-8">
          {(['signin', 'signup', 'magic'] as AuthMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => { setAuthMode(mode); setMessage(null); }}
              className={`flex-1 py-2 px-3 rounded-full text-sm font-medium transition-all ${
                authMode === mode
                  ? 'bg-black text-white'
                  : 'text-black/50 hover:text-black'
              }`}
            >
              {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Magic Link'}
            </button>
          ))}
        </div>

        {/* Sign In / Sign Up Form */}
        {(authMode === 'signin' || authMode === 'signup') && (
          <form onSubmit={handleEmailPasswordAuth} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-black mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="input"
                placeholder="••••••••"
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
              />
            </div>

            {authMode === 'signup' && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-black mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="input"
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
            )}

            {message && (
              <div
                className={`p-4 rounded-xl text-sm ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary btn-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="spinner" />
              ) : (
                authMode === 'signin' ? 'Sign In' : 'Create Account'
              )}
            </button>

            {authMode === 'signin' && (
              <p className="text-center text-sm text-black/40">
                <button
                  type="button"
                  onClick={() => setAuthMode('magic')}
                  className="text-black hover:underline"
                >
                  Forgot password? Use magic link
                </button>
              </p>
            )}
          </form>
        )}

        {/* Magic Link Form */}
        {authMode === 'magic' && (
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div>
              <label htmlFor="magic-email" className="block text-sm font-medium text-black mb-2">
                Email
              </label>
              <input
                id="magic-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input"
                placeholder="you@example.com"
              />
            </div>

            {message && (
              <div
                className={`p-4 rounded-xl text-sm ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary btn-lg disabled:opacity-50"
            >
              {loading ? <span className="spinner" /> : 'Send Magic Link'}
            </button>

            <p className="text-center text-sm text-black/40">
              We'll email you a secure link to sign in
            </p>
          </form>
        )}

        {/* Trust Signals */}
        <div className="mt-10 pt-6 border-t border-black/5">
          <div className="flex items-center justify-center gap-6 text-xs text-black/40">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              No training on files
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Auto-deleted
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center space-y-3">
          <Link href="/" className="text-sm text-black/50 hover:text-black">
            ← Back to home
          </Link>
          <p className="text-sm text-black/40">
            <Link href="/sample" className="hover:text-black underline">
              Try a sample report
            </Link>
            {' '}(no sign-in needed)
          </p>
        </div>
      </div>
    </div>
  );
}
