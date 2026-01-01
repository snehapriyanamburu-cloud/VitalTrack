'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/home-header';
import MedicationCard from '@/components/app/medication-card';
import { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { collection, query, onSnapshot, doc, Timestamp, addDoc } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { isToday, parse, startOfDay, isSameDay } from 'date-fns';

export type MedicationStatus = 'pending' | 'taken' | 'missed';

const LOW_STOCK_THRESHOLD = 3;

export default function HomePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [medicationStatuses, setMedicationStatuses] = useState<Map<string, MedicationStatus>>(new Map());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    // This effect runs only once on the client after initial hydration
    const saved = window.localStorage.getItem('medicationStatuses');
    const savedDate = window.localStorage.getItem('medicationStatusesDate');
    
    if (saved && savedDate && isToday(new Date(savedDate))) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setMedicationStatuses(new Map(parsed));
        }
      } catch (e) {
        console.error("Failed to parse medication statuses from localStorage", e);
        setMedicationStatuses(new Map());
      }
    } else {
        // Clear storage if it's a new day
        window.localStorage.removeItem('medicationStatuses');
        window.localStorage.removeItem('medicationStatusesDate');
    }
  }, []);

  useEffect(() => {
    const today = startOfDay(new Date()).toISOString();
    window.localStorage.setItem('medicationStatusesDate', today);
  }, [medicationStatuses]);

  const updateStatuses = useCallback((newStatuses: Map<string, MedicationStatus>) => {
    setMedicationStatuses(newStatuses);
    window.localStorage.setItem('medicationStatuses', JSON.stringify(Array.from(newStatuses.entries())));
  }, []);
  
  const medicationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'medications'));
  }, [firestore, user]);

  const { data: medications, isLoading: loadingMedications } = useCollection<Medication>(medicationsQuery);

  const handleDoseMissed = useCallback((med: Medication) => {
    updateStatuses(new Map(medicationStatuses).set(med.id, 'missed'));
  }, [medicationStatuses, updateStatuses]);

  const { activeAlarm, dismissAlarm } = useAlarms(medications || [], handleDoseMissed);
  
  const sortedMedications = useMemo(() => {
    if (!medications) return [];

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const getStatusOrder = (status: MedicationStatus) => {
        switch (status) {
            case 'pending': return 1;
            case 'missed': return 2;
            case 'taken': return 3;
            default: return 4;
        }
    }

    const filteredForDay = medications.filter(med => isSameDay(selectedDate, new Date())); // For now, only show today's meds

    return [...filteredForDay].sort((a, b) => {
      const statusA = medicationStatuses.get(a.id) || 'pending';
      const statusB = medicationStatuses.get(b.id) || 'pending';

      const statusOrderA = getStatusOrder(statusA);
      const statusOrderB = getStatusOrder(statusB);

      if (statusOrderA !== statusOrderB) {
        return statusOrderA - statusOrderB;
      }
      
      if (!a.alarmTime || !b.alarmTime) {
        return 0;
      }

      const timeA = parse(a.alarmTime, 'HH:mm', new Date());
      const timeB = parse(b.alarmTime, 'HH:mm', new Date());

      const minutesA = timeA.getHours() * 60 + timeA.getMinutes();
      const minutesB = timeB.getHours() * 60 + timeB.getMinutes();

      const diffA = (minutesA - currentTime + 24 * 60) % (24 * 60);
      const diffB = (minutesB - currentTime + 24 * 60) % (24 * 60);

      return diffA - diffB;
    });
  }, [medications, medicationStatuses, selectedDate]);

  const handleToggleTaken = useCallback((med: Medication) => {
    if (!user || !firestore) return;
    
    const currentStatus = medicationStatuses.get(med.id) || 'pending';
    
    if (currentStatus === 'pending') {
        const newStatus = 'taken';
        updateStatuses(new Map(medicationStatuses).set(med.id, newStatus));

        const newRemainingPills = med.remainingPills - med.pillsPerDose;
        const medRef = doc(firestore, 'users', user.uid, 'medications', med.id);
        updateDocumentNonBlocking(medRef, { remainingPills: newRemainingPills });
        
        if (newRemainingPills <= LOW_STOCK_THRESHOLD) {
             const alertsRef = collection(firestore, 'users', user.uid, 'alerts');
             addDoc(alertsRef, {
                 userId: user.uid,
                 medicationId: med.id,
                 type: 'low_stock',
                 message: `You are running low on ${med.name}. Only ${newRemainingPills} pills left.`,
                 createdAt: Timestamp.now(),
                 isRead: false
             });
        }

        toast({
            title: 'Dose Marked as Taken',
            description: `${med.name} has been recorded.`,
        });

        if (activeAlarm?.id === med.id) {
            dismissAlarm(false); // Don't mark as missed
        }
    }
  }, [user, firestore, toast, activeAlarm, dismissAlarm, medicationStatuses, updateStatuses]);
  
  const handleTakeFromNotification = useCallback((med: Medication) => {
     if (!user || !firestore) return;

    updateStatuses(new Map(medicationStatuses).set(med.id, 'taken'));

    const newRemainingPills = med.remainingPills - med.pillsPerDose;
    const medRef = doc(firestore, 'users', user.uid, 'medications', med.id);
    updateDocumentNonBlocking(medRef, { remainingPills: newRemainingPills });

    if (newRemainingPills <= LOW_STOCK_THRESHOLD) {
        const alertsRef = collection(firestore, 'users', user.uid, 'alerts');
        addDoc(alertsRef, {
            userId: user.uid,
            medicationId: med.id,
            type: 'low_stock',
            message: `You are running low on ${med.name}. Only ${newRemainingPills} pills left.`,
            createdAt: Timestamp.now(),
            isRead: false
        });
   }
    
    toast({
        title: 'Dose Marked as Taken',
        description: `${med.name} has been recorded.`,
    });
    dismissAlarm(false); // Don't mark as missed
  }, [user, firestore, toast, dismissAlarm, medicationStatuses, updateStatuses]);


  return (
    <AppLayout>
      <Header />
      <div className="p-4 space-y-4 -mt-8">
        <h2 className="text-xl font-bold font-headline pt-4">Today&apos;s Medications</h2>
        {loadingMedications ? (
          <div className="flex justify-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : sortedMedications && sortedMedications.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {sortedMedications.map((med, index) => (
              <MedicationCard 
                key={med.id} 
                medication={med} 
                isNext={index === 0 && (medicationStatuses.get(med.id) || 'pending') === 'pending'}
                onToggleTaken={() => handleToggleTaken(med)}
                status={medicationStatuses.get(med.id) || 'pending'}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg bg-background/50">
            <p className="font-semibold">No medications scheduled for today.</p>
            <p className="text-sm">Tap on &apos;Add Med&apos; to add a new medication.</p>
          </div>
        )}
      </div>
      {activeAlarm && (
        <FullScreenNotification 
          medication={activeAlarm}
          onTake={handleTakeFromNotification}
          onDismiss={() => dismissAlarm(true)} // Mark as missed on dismiss
        />
      )}
    </AppLayout>
  );
}
