'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface AuthGuardProps {
  children: React.ReactNode;
  requireVerified?: boolean;
}

export default function AuthGuard({ children, requireVerified = false }: AuthGuardProps) {
  const { isAuthenticated, user, loading } = useSelector((s: RootState) => s.auth);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4 text-center">
        <div className="text-gray-700">Please sign in to continue.</div>
        <Link href="/auth/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  if (requireVerified && user && !user.verified) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3 text-center">
        <div className="text-gray-700">Your email is not verified. Please verify to access this page.</div>
        <Link href="/dashboard">
          <Button variant="outline">Go to dashboard</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}


