'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import BottomNav from './bottom-nav';
import PasswordLockScreen from './password-lock-screen';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, appLocked, setAppLocked } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/get-started');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (appLocked) {
    return <PasswordLockScreen onUnlock={() => setAppLocked(false)} />;
  }

  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
