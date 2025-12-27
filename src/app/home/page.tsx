'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/header';
import MedicationCard from '@/components/app/medication-card';
import { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, Timestamp, setDoc, doc, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function HomePage() {
  const { user } = useAuth();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const fetchMedications = async () => {
      try {
        setLoading(true);
        const q = query(collection(db, 'medications'), where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const meds: Medication[] = [];
        querySnapshot.forEach((doc) => {
          meds.push({ id: doc.id, ...doc.data() } as Medication);
        });
        setMedications(meds);
      } catch (error) {
        console.error('Error fetching medications: ', error);
        toast({
          title: 'Error',
          description: 'Could not fetch medications.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMedications();
  }, [user, toast]);

  const { activeAlarm, dismissAlarm } = useAlarms(medications);

  const handleTakeMedication = async (med: Medication) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'doses'), {
          userId: user.uid,
          medicationId: med.id,
          medicationName: med.name,
          medicationImageUrl: med.imageUrl,
          medicationImageHint: med.imageHint || '',
          scheduledAt: Timestamp.fromDate(new Date()), // This should be the actual scheduled time
          status: 'Taken',
          takenAt: Timestamp.now(),
      });

      toast({
        title: 'Dose Marked as Taken',
        description: `${med.name} has been recorded.`,
      });
      dismissAlarm();
    } catch (error) {
      console.error('Error marking dose as taken: ', error);
      toast({
        title: 'Error',
        description: 'Could not record dose.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AppLayout>
      <Header />
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold font-headline">Today&apos;s Medications</h2>
        {loading ? (
          <div className="flex justify-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : medications.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {medications.map((med) => (
              <MedicationCard key={med.id} medication={med} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg">
            <p className="font-semibold">No medications scheduled for today.</p>
            <p className="text-sm">Tap on &apos;Add Med&apos; to add a new medication.</p>
          </div>
        )}
      </div>
      {activeAlarm && (
        <FullScreenNotification 
          medication={activeAlarm}
          onTake={handleTakeMedication}
          onDismiss={dismissAlarm}
        />
      )}
    </AppLayout>
  );
}
