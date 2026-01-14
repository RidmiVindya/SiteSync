'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './providers';
import { getRoleDashboard } from '@/lib/auth';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push(getRoleDashboard(user.role));
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  return <div>Loading...</div>;
}
