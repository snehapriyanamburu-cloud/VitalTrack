'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/header';
import MedicationCard from '@/components/app/medication-card';
import { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useMemo, useState, useEffect } from 'react';
import { collection, query } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { isToday, parse } from 'date-fns';

export default function HomePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [takenMedicationIds, setTakenMedicationIds] = useState<Set<string>>(new Set());
  const [lastTakenResetDate, setLastTakenResetDate] = useState<Date | null>(null);

  useEffect(() => {
    const today = new Date();
    if (!lastTakenResetDate || !isToday(lastTakenResetDate)) {
      setTakenMedicationIds(new Set());
      setLastTakenResetDate(today);
    }
  }, [lastTakenResetDate]);

  const medicationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'medications'));
  }, [firestore, user]);

  const { data: medications, isLoading: loading } = useCollection<Medication>(medicationsQuery);

  const { activeAlarm, dismissAlarm } = useAlarms(medications || []);
  
  const sortedMedications = useMemo(() => {
    if (!medications) return [];

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    return [...medications].sort((a, b) => {
      const isATaken = takenMedicationIds.has(a.id);
      const isBTaken = takenMedicationIds.has(b.id);

      if (isATaken && !isBTaken) return 1;
      if (!isATaken && isBTaken) return -1;
      
      const timeA = parse(a.alarmTime, 'HH:mm', new Date());
      const timeB = parse(b.alarmTime, 'HH:mm', new Date());

      const minutesA = timeA.getHours() * 60 + timeA.getMinutes();
      const minutesB = timeB.getHours() * 60 + timeB.getMinutes();

      const diffA = (minutesA - currentTime + 24 * 60) % (24 * 60);
      const diffB = (minutesB - currentTime + 24 * 60) % (24 * 60);

      return diffA - diffB;
    });
  }, [medications, takenMedicationIds]);

  const handleTakeMedication = async (med: Medication) => {
    if (!user) return;
    setTakenMedicationIds(prev => new Set(prev).add(med.id));
    toast({
      title: 'Dose Marked as Taken',
      description: `${med.name} has been recorded.`,
    });
    dismissAlarm();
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
        ) : sortedMedications && sortedMedications.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {sortedMedications.map((med) => (
              <MedicationCard 
                key={med.id} 
                medication={med} 
                isTaken={takenMedicationIds.has(med.id)} 
              />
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
