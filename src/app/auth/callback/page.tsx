"use client"
import React, { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAppDispatch } from '../../../core/hooks';
import { setOAuthSession } from '../../../core/slices/authSlice';
import { setAccessToken } from '../../../lib/api/axios';
import * as authApi from '../../../lib/api/authApi';
import { useT } from '../../../lib/i18n';
import { usePageTitle } from '../../../hooks/use-page-title';

function AuthCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const t = useT();
  usePageTitle(t('title.signingIn'));

  useEffect(() => {
    const handleOAuthCallback = async () => {
      const accessToken = searchParams.get('access_token');
      const error = searchParams.get('error');

      if (accessToken) {
        try {
          setAccessToken(accessToken);
          const user = await authApi.getProfile();
          dispatch(setOAuthSession({ user, accessToken }));

          router.push('/dashboard');
        } catch {
          router.push('/dashboard');
        }
      } else if (error) {
        router.replace('/?error=oauth_failed');
      } else {
        router.push('/');
      }
    };

    handleOAuthCallback();
  }, [searchParams, router, dispatch]);

  return (
    <main id="main" className="min-h-screen bg-[var(--briefing-bg)] flex items-center justify-center">
      <h1 className="sr-only">{t('title.signingIn')}</h1>
      <div className="text-center flex flex-col items-center gap-4">
        <div className="bars-loader"><i/><i/><i/><i/></div>
        <p className="br-eyebrow">{t('title.signingIn')}</p>
      </div>
    </main>
  );
}

export default function AuthCallbackPage() {
  const t = useT();
  return (
    <Suspense fallback={
      <main id="main" className="min-h-screen bg-[var(--briefing-bg)] flex items-center justify-center">
        <h1 className="sr-only">{t('title.signingIn')}</h1>
        <div className="bars-loader"><i/><i/><i/><i/></div>
      </main>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}
