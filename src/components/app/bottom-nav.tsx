'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, Bell, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Alert } from '@/lib/types';

const navItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/add-medication', icon: PlusCircle, label: 'Add Med' },
  { href: '/alerts', icon: Bell, label: 'Alerts' },
  { href: '/missed-doses', icon: History, label: 'History' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const firestore = useFirestore();

  const unreadAlertsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'alerts'), where('isRead', '==', false));
  }, [user, firestore]);

  const { data: unreadAlerts } = useCollection<Alert>(unreadAlertsQuery);
  const unreadCount = unreadAlerts?.length || 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 mx-auto h-20 max-w-md border-t bg-background shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
      <div className="grid h-full grid-cols-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const isAlerts = item.label === 'Alerts';

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-sm font-medium',
                isActive ? 'text-primary' : 'text-gray-500'
              )}
            >
              <div className="relative">
                <item.icon className="h-6 w-6" />
                {isAlerts && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
