import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { LogIn, LogOut, Loader2 } from 'lucide-react';

export default function LoginButton() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const err = error as Error;
        if (err?.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <button
      onClick={handleAuth}
      disabled={isLoggingIn}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-inter font-medium transition-all ${
        isAuthenticated
          ? 'btn-gold-outline'
          : 'btn-gold'
      } disabled:opacity-50`}
    >
      {isLoggingIn ? (
        <Loader2 size={14} className="animate-spin" />
      ) : isAuthenticated ? (
        <LogOut size={14} />
      ) : (
        <LogIn size={14} />
      )}
      {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login'}
    </button>
  );
}
