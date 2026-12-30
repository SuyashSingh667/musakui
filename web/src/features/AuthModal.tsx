import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { Cloud, LogOut, RefreshCw, X } from 'lucide-react';
import { auth, googleProvider } from '../core/firebase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onSyncNow: () => void;
  learnedCount: number;
}

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/password sign-in is not enabled in Firebase Console.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Check your internet connection and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized in Firebase Console yet.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in popup was closed before completing.';
  }
  return err instanceof Error ? err.message : 'Authentication failed.';
}

export function AuthModal({
  open,
  onClose,
  user,
  syncStatus,
  onSyncNow,
  learnedCount,
}: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNative = Capacitor.isNativePlatform();
  const prevUserRef = useRef<User | null>(user);

  useEffect(() => {
    if (!prevUserRef.current && user && open) {
      dialogRef.current?.close();
      onClose();
    }
    prevUserRef.current = user;
  }, [user, open, onClose]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setError(null);
      setBusy(false);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const handleGoogle = async () => {
    setBusy(true);
    setError(null);
    try {
      if (isNative) {
        const res = await FirebaseAuthentication.signInWithGoogle();
        const idToken = res.credential?.idToken;
        if (!idToken) {
          throw new Error('Google Sign-In did not return an ID token.');
        }
        await signInWithCredential(
          auth,
          GoogleAuthProvider.credential(idToken, res.credential?.accessToken),
        );
      } else {
        await signInWithPopup(auth, googleProvider);
      }
      dialogRef.current?.close();
      onClose();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      } else {
        await createUserWithEmailAndPassword(auth, cleanEmail, password);
      }
      setPassword('');
      dialogRef.current?.close();
      onClose();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,420px)] rounded-3xl border-2 border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] p-0 shadow-2xl"
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">
              {user ? 'Your Account' : 'Save Your Progress'}
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              {user
                ? 'Your kanji jar and streak sync across devices.'
                : 'Sign in to sync your kanji across laptop & phone.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--elevated)] cursor-pointer"
            aria-label="Close account modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 p-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'User'}
                  className="w-10 h-10 rounded-full border border-[var(--hairline)]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[var(--matcha)] text-white font-display font-bold flex items-center justify-center">
                  {(user.displayName ?? user.email ?? 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold truncate">
                  {user.displayName ?? 'Musakui Learner'}
                </div>
                <div className="text-xs text-[var(--muted)] truncate">
                  {user.email}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/40 px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
                <Cloud className="w-3.5 h-3.5 text-[var(--matcha)]" />
                {syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'error'
                    ? 'Sync error'
                    : `Synced (${learnedCount} kanji)`}
              </span>
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] hover:text-[var(--vermilion)] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                Sync now
              </button>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 hover:bg-[var(--elevated)] py-2.5 text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="w-full rounded-2xl border-2 border-[var(--ink)]/25 bg-[var(--bg)] hover:bg-[var(--elevated)] py-2.5 px-4 text-sm font-bold flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
              <div className="flex-1 h-px bg-[var(--hairline)]" />
              <span>or with email</span>
              <div className="flex-1 h-px bg-[var(--hairline)]" />
            </div>

            <div className="grid grid-cols-2 rounded-xl border border-[var(--hairline)] bg-[var(--bg)]/50 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} noValidate className="space-y-3">
              <input
                type="email"
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl border border-[var(--hairline)] bg-[var(--bg)]/60 px-3.5 py-2 text-base sm:text-sm outline-none focus:border-[var(--matcha)]"
              />
              <input
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                className="w-full rounded-xl border border-[var(--hairline)] bg-[var(--bg)]/60 px-3.5 py-2 text-base sm:text-sm outline-none focus:border-[var(--matcha)]"
              />

              {error && (
                <div className="text-xs font-medium text-[var(--vermilion)]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-2xl bg-[var(--matcha)] text-white py-2.5 text-sm font-bold hover:opacity-95 transition cursor-pointer disabled:opacity-50"
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </dialog>
  );
}
