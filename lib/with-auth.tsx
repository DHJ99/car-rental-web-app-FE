'use client';

import React, { ComponentType, FC, Suspense, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function withAuth<P extends object>(Wrapped: ComponentType<P>, requireVerified: boolean = false) {
  const GuardInner: FC<P> = (props) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const redirectTarget = searchParams?.toString()
      ? `${pathname}?${searchParams?.toString()}`
      : pathname || '/';

    const { isAuthenticated, user, loading } = useSelector((s: RootState) => s.auth);

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        const url = `/auth/login?redirect=${encodeURIComponent(redirectTarget)}`;
        router.replace(url);
      }
    }, [loading, isAuthenticated, router, redirectTarget]);

    useEffect(() => {
      if (!loading && isAuthenticated && requireVerified && user && !user.verified) {
        router.replace('/dashboard');
      }
    }, [loading, isAuthenticated, requireVerified, user, router]);

    if (loading || !isAuthenticated) {
      return (
        <div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>
      );
    }

    if (requireVerified && user && !user.verified) {
      return null;
    }

    return <Wrapped {...(props as P)} />;
  };

  const ComponentWithAuth: FC<P> = (props) => (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>}>
      <GuardInner {...(props as P)} />
    </Suspense>
  );

  ComponentWithAuth.displayName = `withAuth(${(Wrapped as any).displayName || (Wrapped as any).name || 'Component'})`;

  return ComponentWithAuth;
}


