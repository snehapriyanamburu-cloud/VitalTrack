'use client';

import AppLayout from '@/components/app/app-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Bell, AlertTriangle, Pill } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Alert } from '@/lib/types';
import { collection, orderBy, query, doc, writeBatch } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

function AlertIcon({ type }: { type: Alert['type'] }) {
  switch (type) {
    case 'low_stock':
      return <Pill className="h-5 w-5 text-yellow-500" />;
    case 'missed_dose':
      return <AlertTriangle className="h-5 w-5 text-destructive" />;
    default:
      return <Bell className="h-5 w-5 text-blue-500" />;
  }
}

function AlertCard({ alert }: { alert: Alert }) {
  const isLowStock = alert.type === 'low_stock';
  const isMissedDose = alert.type === 'missed_dose';

  return (
    <Card className={`
      ${isLowStock ? 'bg-yellow-50 border-yellow-200' : ''}
      ${isMissedDose ? 'bg-red-50 border-red-200' : ''}
    `}>
      <CardContent className="p-4 flex items-start gap-4">
        <div className="mt-1">
          <AlertIcon type={alert.type} />
        </div>
        <div className="flex-grow">
          <p className="font-semibold">{alert.message}</p>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(alert.createdAt.toDate(), { addSuffix: true })}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AlertsPage() {
  const { user } = useAuth();
  const firestore = useFirestore();

  const alertsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'alerts'), orderBy('createdAt', 'desc'));
  }, [user, firestore]);

  const { data: alerts, isLoading } = useCollection<Alert>(alertsQuery);

  useEffect(() => {
    if (user && firestore && alerts) {
      const unreadAlerts = alerts.filter(alert => !alert.isRead);
      if (unreadAlerts.length > 0) {
        const batch = writeBatch(firestore);
        unreadAlerts.forEach(alert => {
          const alertRef = doc(firestore, 'users', user.uid, 'alerts', alert.id);
          batch.update(alertRef, { isRead: true });
        });
        batch.commit().catch(console.error);
      }
    }
  }, [alerts, user, firestore]);

  return (
    <AppLayout>
      <div className="p-4">
        <Card className="border-0 shadow-none">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center mt-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : alerts && alerts.length > 0 ? (
              <div className="space-y-4">
                {alerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg">
                <Bell className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-4 font-semibold">No new alerts.</p>
                <p className="text-sm">Important notifications will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
