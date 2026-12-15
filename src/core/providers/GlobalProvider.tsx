'use client';
import React, { ReactNode, useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { store } from '../store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { applyRefreshedToken, forgetSession, hasSessionCookie, refreshSession } from '../slices/authSlice';
import { markSessionReady, setLogoutHandler, setTokenRefreshedHandler } from '../../lib/api/axios';
import { finishSignOut, forgetSignOut, leaveThisTab, listenToOtherTabs } from '../../lib/auth/session';
import { QueryProvider } from './QueryProvider';

const PROTECTED_PREFIXES = ['/dashboard', '/wallet', '/submissions', '/account'];

function isProtectedPath(path: string | null): boolean {
  if (!path) return false;
  return PROTECTED_PREFIXES.some(p => path.startsWith(p));
}

/** Somebody who only came to read a shared summary: asking who they are would cost one call to the API per view. */
const isPassingBy = () => window.location.pathname.startsWith('/v/') && !hasSessionCookie();

const SessionUnreachable = dynamic(() => import('../../components/layout/session-unreachable'));

// These pages bring their own skeletons and hold no data of their own, so they show at once.
const PAINTS_BEFORE_SESSION = /^\/(dashboard$|wallet$|account$|submissions\/)/;

interface GlobalProviderProps {
  children: ReactNode;
}

function AuthInitializer({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { isSessionLoading, isSessionUnreachable, isAuthenticated, user } = useAppSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const personId = user?.id ?? null;
  const lastPersonId = useRef<number | null>(null);

  useEffect(() => {
    setLogoutHandler(() => {
      dispatch(forgetSession());
      window.location.href = '/';
    });
    setTokenRefreshedHandler((session) => dispatch(applyRefreshedToken(session)));

    // Here and not in that page, which may run later than this.
    const isBackFromProvider =
      window.location.pathname === '/auth/callback' && !new URLSearchParams(window.location.search).has('error');
    if (isBackFromProvider) forgetSignOut();

    const check = finishSignOut() || isPassingBy() ? dispatch(forgetSession()) : dispatch(refreshSession());
    check.finally(markSessionReady);

    return listenToOtherTabs((news) => {
      if (news.type === 'out') {
        leaveThisTab();
        dispatch(forgetSession());
      } else if (news.userId !== store.getState().auth.user?.id) {
        dispatch(refreshSession());
      }
    });
  }, [dispatch]);

  // The next person to sign in on this tab must not see what this one had on screen.
  useEffect(() => {
    if (lastPersonId.current !== null && lastPersonId.current !== personId) {
      void queryClient.cancelQueries();
      // With somebody else here, what is on screen asks again.
      if (personId === null) queryClient.clear();
      else void queryClient.resetQueries();
    }
    lastPersonId.current = personId;
  }, [personId, queryClient]);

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
