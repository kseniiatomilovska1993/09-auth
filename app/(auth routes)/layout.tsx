'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Loader from '@/components/Loader/Loader';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Drop stale cached RSC payloads so the proxy re-checks the session.
    router.refresh();
    setLoading(false);
  }, [router]);

  return <>{loading ? <Loader /> : children}</>;
}
