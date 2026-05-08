import { useEffect, useState } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '../context/AuthContext';
import { GOOGLE_AUTH, GOOGLE_CONFIGURED } from '../config/googleAuth';

WebBrowser.maybeCompleteAuthSession();

export type GoogleAuthStatus = 'idle' | 'loading' | 'success' | 'error' | 'not_configured';

// Hardcoded proxy URL — stable, HTTPS, accepted by Google.
// For production native builds swap this to makeRedirectUri({ scheme: 'capp' }).
const redirectUri = 'https://auth.expo.io/@arun2110/capp';

export function useGoogleAuth() {
  const { signInWithGoogle } = useAuth();
  const [status, setStatus] = useState<GoogleAuthStatus>(
    GOOGLE_CONFIGURED ? 'idle' : 'not_configured'
  );
  const [errorMessage, setErrorMessage] = useState('');

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId:     GOOGLE_AUTH.webClientId     || undefined,
    iosClientId:     GOOGLE_AUTH.iosClientId     || undefined,
    androidClientId: GOOGLE_AUTH.androidClientId || undefined,
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success' && response.authentication?.accessToken) {
      setStatus('loading');
      fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${response.authentication.accessToken}` },
      })
        .then((r) => r.json())
        .then(async (data) => {
          if (!data.id || !data.email) throw new Error('Invalid Google profile');
          await signInWithGoogle({ id: data.id, email: data.email, name: data.name ?? data.email });
          setStatus('success');
        })
        .catch((err) => {
          console.error('Google sign-in error', err);
          setErrorMessage('Google sign-in failed. Please try again.');
          setStatus('error');
        });
    } else if (response?.type === 'error') {
      setErrorMessage(response.error?.message ?? 'Google sign-in was cancelled.');
      setStatus('error');
    } else if (response?.type === 'dismiss') {
      setStatus('idle');
    }
  }, [response, signInWithGoogle]);

  const signIn = async () => {
    if (!GOOGLE_CONFIGURED) {
      setErrorMessage('Google sign-in not configured. Add client IDs to src/config/googleAuth.ts');
      setStatus('error');
      return;
    }
    console.log('[Google Auth] Redirect URI:', redirectUri);
    setStatus('loading');
    setErrorMessage('');
    await promptAsync();
  };

  const resetError = () => {
    setStatus(GOOGLE_CONFIGURED ? 'idle' : 'not_configured');
    setErrorMessage('');
  };

  return { signIn, status, errorMessage, resetError, isLoading: status === 'loading', isConfigured: GOOGLE_CONFIGURED, redirectUri };
}
