'use client';
import React, { ReactNode, useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { store } from '../store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { logout, applyRefreshedToken, refreshSession } from '../slices/authSlice';
import { markSessionReady, setLogoutHandler, setTokenRefreshedHandler, setAccessToken } from '../../lib/api/axios';
import { QueryProvider } from './QueryProvider';

const PROTECTED_PREFIXES = ['/dashboard', '/wallet', '/submissions'];

function isProtectedPath(path: string | null): boolean {
  if (!path) return false;
  return PROTECTED_PREFIXES.some(p => path.startsWith(p));
}

const SessionUnreachable = dynamic(() => import('../../components/layout/session-unreachable'));

// These pages bring their own skeletons and hold no data of their own, so they show at once.
const PAINTS_BEFORE_SESSION = /^\/(dashboard$|wallet$|submissions\/)/;

interface GlobalProviderProps {
  children: ReactNode;
}

function AuthInitializer({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { isSessionLoading, isSessionUnreachable, isAuthenticated } = useAppSelector((state: any) => state.auth);
  const queryClient = useQueryClient();
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    setLogoutHandler(() => {
      setAccessToken(null);
      store.dispatch(logout());
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    });

    setTokenRefreshedHandler((data) => {
      store.dispatch(applyRefreshedToken(data as any));
    });

    dispatch(refreshSession()).finally(markSessionReady);
  }, [dispatch]);

  // The next person to sign in on this tab must not see what this one had on screen.
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) queryClient.clear();
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated, queryClient]);

  // After session check resolves: if unauthenticated on a protected route, redirect to home.
  // This handles expired/invalid sessions without an infinite navigation loop (public routes
  // render in place as unauthenticated).
  useEffect(() => {
    if (!isSessionLoading && !isSessionUnreachable && !isAuthenticated && isProtectedPath(pathname)) {
      router.replace('/');
    }
  }, [isSessionLoading, isSessionUnreachable, isAuthenticated, pathname, router]);

  // Only hard-block rendering on protected routes — public pages render immediately
  // while the session check runs in the background.
  if (isSessionLoading && isProtectedPath(pathname) && !PAINTS_BEFORE_SESSION.test(pathname ?? '')) {
    return (
      <div className="min-h-screen bg-[var(--briefing-bg)] flex items-center justify-center">
        <div className="bars-loader"><i /><i /><i /><i /></div>
      </div>
    );
  }

  // An outage is not a logout: sending a signed-in person to the landing page would tell them they lost the session.
  if (isSessionUnreachable && !isAuthenticated && isProtectedPath(pathname)) return <SessionUnreachable />;

  return <>{children}</>;
}

export function GlobalProvider({ children }: GlobalProviderProps) {
  return (
    <Provider store={store}>
      <QueryProvider>
        <AuthInitializer>
          {children}
        </AuthInitializer>
      </QueryProvider>
    </Provider>
  );
}
