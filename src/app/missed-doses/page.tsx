'use client';

import AppLayout from '@/components/app/app-layout';
import MissedDoseCard from '@/components/app/missed-dose-card';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Dose } from '@/lib/types';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MissedDosesPage() {
  const { user } = useAuth();
  const [missedDoses, setMissedDoses] = useState<Dose[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const fetchMissedDoses = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'doses'),
          where('userId', '==', user.uid),
          where('status', '==', 'Missed'),
          orderBy('scheduledAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const doses: Dose[] = [];
        querySnapshot.forEach((doc) => {
          doses.push({ id: doc.id, ...doc.data() } as Dose);
        });
        setMissedDoses(doses);
      } catch (error) {
        console.error('Error fetching missed doses: ', error);
        toast({
          title: 'Error',
          description: 'Could not fetch missed dose history.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMissedDoses();
  }, [user, toast]);

  return (
    <AppLayout>
      <div className="p-4">
        <Card className="border-0 shadow-none">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Missed Dose History</CardTitle>
          </CardHeader>
        </Card>
        <div className="space-y-4 mt-4">
          {loading ? (
            <div className="flex justify-center mt-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : missedDoses.length > 0 ? (
            missedDoses.map((dose) => <MissedDoseCard key={dose.id} dose={dose} />)
          ) : (
            <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg">
              <p className="font-semibold">No missed doses!</p>
              <p className="text-sm">Keep up the great work.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
