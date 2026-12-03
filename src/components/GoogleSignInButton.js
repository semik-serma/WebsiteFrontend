'use client';

import { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { api, apiClient, GOOGLE_AUTH_STATE_KEY } from '@/lib/api';

export default function GoogleSignInButton({ text = 'continue_with' }) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const label = text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google';

  async function startGoogleSignIn() {
    setIsConnecting(true);
    setError('');

    try {
      const redirectUri = `${window.location.origin}/auth/google/callback`;
      const { data } = await apiClient.get(api.auth.googleUrl(redirectUri), { timeout: 15000 });
      const authorizationUrl = new URL(data?.data?.url);

      if (authorizationUrl.origin !== 'https://accounts.google.com' ||
          authorizationUrl.pathname !== '/o/oauth2/v2/auth' ||
          authorizationUrl.searchParams.get('redirect_uri') !== redirectUri) {
        throw new Error('Unexpected Google authorization URL.');
      }

      const state = window.crypto.randomUUID();
      sessionStorage.setItem(GOOGLE_AUTH_STATE_KEY, state);
      authorizationUrl.searchParams.set('state', state);
      window.location.assign(authorizationUrl.href);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not connect to Google. Please try again.');
      setIsConnecting(false);
    }
  }

  return (
    <div className="space-y-2 text-center text-sm">
      <button
        type="button"
        onClick={startGoogleSignIn}
        disabled={isConnecting}
        aria-busy={isConnecting}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 font-medium text-white transition-colors hover:border-white/30 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 disabled:cursor-wait disabled:opacity-70"
      >
        {isConnecting ? (
          <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-white/30 border-t-white motion-safe:animate-spin" />
        ) : (
          <FcGoogle aria-hidden="true" className="size-5 shrink-0" />
        )}
        <span>{isConnecting ? 'Connecting to Google…' : label}</span>
      </button>
      {error && <p role="alert" className="text-red-200">{error}</p>}
    </div>
  );
}
