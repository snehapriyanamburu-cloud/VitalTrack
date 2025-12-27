'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/header';
import MedicationCard from '@/components/app/medication-card';
import { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { collection, query, collectionGroup, where, onSnapshot } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { isToday, parse, format, startOfDay } from 'date-fns';

export type MedicationStatus = 'pending' | 'taken' | 'missed';

export default function HomePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [medicationStatuses, setMedicationStatuses] = useState<Map<string, MedicationStatus>>(new Map());
  const [lastStatusResetDate, setLastStatusResetDate] = useState<Date | null>(null);

  useEffect(() => {
    const today = startOfDay(new Date());
    if (!lastStatusResetDate || !isToday(lastStatusResetDate)) {
      setMedicationStatuses(new Map());
      setLastStatusResetDate(today);
    }
  }, [lastStatusResetDate]);
  
  const medicationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'medications'));
  }, [firestore, user]);

  const { data: medications, isLoading: loadingMedications } = useCollection<Medication>(medicationsQuery);

  const missedDosesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
        collectionGroup(firestore, 'missedDoses'),
        where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  useEffect(() => {
    if (!missedDosesQuery) return;
    const unsubscribe = onSnapshot(missedDosesQuery, (snapshot) => {
        const today = new Date();
        snapshot.docs.forEach(doc => {
            const missedDose = doc.data();
            const missedDate = missedDose.missedDateTime.toDate();
            if (isToday(missedDate)) {
                setMedicationStatuses(prev => {
                    const newStatuses = new Map(prev);
                    // Only set to missed if not already taken
                    if (newStatuses.get(missedDose.medicationId) !== 'taken') {
                        newStatuses.set(missedDose.medicationId, 'missed');
                    }
                    return newStatuses;
                });
            }
        });
    });
    return () => unsubscribe();
  }, [missedDosesQuery]);


  const { activeAlarm, dismissAlarm } = useAlarms(medications || []);
  
  const sortedMedications = useMemo(() => {
    if (!medications) return [];

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    return [...medications].sort((a, b) => {
      const timeA = parse(a.alarmTime, 'HH:mm', new Date());
      const timeB = parse(b.alarmTime, 'HH:mm', new Date());

      const minutesA = timeA.getHours() * 60 + timeA.getMinutes();
      const minutesB = timeB.getHours() * 60 + timeB.getMinutes();

      const diffA = (minutesA - currentTime + 24 * 60) % (24 * 60);
      const diffB = (minutesB - currentTime + 24 * 60) % (24 * 60);

      return diffA - diffB;
    });
  }, [medications]);

  const handleToggleTaken = useCallback((med: Medication) => {
    if (!user) return;
    
    setMedicationStatuses(prev => {
        const newStatuses = new Map(prev);
        const currentStatus = newStatuses.get(med.id);
        
        if (currentStatus === 'taken') {
            newStatuses.set(med.id, 'pending');
             toast({
                title: 'Dose Marked as Pending',
                description: `${med.name} dose status reset.`,
            });
        } else {
            newStatuses.set(med.id, 'taken');
             toast({
                title: 'Dose Marked as Taken',
                description: `${med.name} has been recorded.`,
            });
        }
        return newStatuses;
    });

    if (activeAlarm?.id === med.id) {
        dismissAlarm();
    }
  }, [user, toast, activeAlarm, dismissAlarm]);
  
  const handleTakeFromNotification = useCallback((med: Medication) => {
    setMedicationStatuses(prev => new Map(prev).set(med.id, 'taken'));
    toast({
        title: 'Dose Marked as Taken',
        description: `${med.name} has been recorded.`,
    });
    dismissAlarm();
  }, [toast, dismissAlarm]);


  return (
    <AppLayout>
      <Header />
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold font-headline">Today&apos;s Medications</h2>
        {loadingMedications ? (
          <div className="flex justify-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : sortedMedications && sortedMedications.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {sortedMedications.map((med) => (
              <MedicationCard 
                key={med.id} 
                medication={med} 
                status={medicationStatuses.get(med.id) || 'pending'}
                onToggleTaken={() => handleToggleTaken(med)}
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
          onTake={handleTakeFromNotification}
          onDismiss={dismissAlarm}
        />
      )}
    </AppLayout>
  );
}
