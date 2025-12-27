'use client';

import AppLayout from '@/components/app/app-layout';
import MissedDoseCard from '@/components/app/missed-dose-card';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { MissedDose, Medication } from '@/lib/types';
import { useEffect, useState } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type MissedDoseWithMedication = MissedDose & { medication: Medication };

export default function MissedDosesPage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const [missedDoses, setMissedDoses] = useState<MissedDoseWithMedication[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !firestore) return;

    const fetchMissedDoses = async () => {
      setLoading(true);
      try {
        const medicationsRef = collection(firestore, 'users', user.uid, 'medications');
        const medicationsSnapshot = await getDocs(medicationsRef);
        const allMissedDoses: MissedDoseWithMedication[] = [];

        for (const medDoc of medicationsSnapshot.docs) {
          const medication = { id: medDoc.id, ...medDoc.data() } as Medication;
          const missedDosesRef = collection(firestore, 'users', user.uid, 'medications', medication.id, 'missedDoses');
          const missedDosesQuery = query(missedDosesRef, orderBy('missedDateTime', 'desc'));
          
          const missedDosesSnapshot = await getDocs(missedDosesQuery);
          missedDosesSnapshot.forEach((doseDoc) => {
            allMissedDoses.push({
              ...(doseDoc.data() as MissedDose),
              id: doseDoc.id,
              medication,
            });
          });
        }
        
        allMissedDoses.sort((a, b) => {
            const timeA = a.missedDateTime?.toDate()?.getTime() || 0;
            const timeB = b.missedDateTime?.toDate()?.getTime() || 0;
            return timeB - timeA;
        });

        setMissedDoses(allMissedDoses);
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
  }, [user, firestore, toast]);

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