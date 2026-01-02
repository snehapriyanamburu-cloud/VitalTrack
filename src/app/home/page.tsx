'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/home-header';
import MedicationCard from '@/components/app/medication-card';
import { Medication, MedicationSchedule } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { collection, query, doc, Timestamp, addDoc } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { isToday, parse, startOfDay, isSameDay } from 'date-fns';

export type MedicationStatus = 'pending' | 'taken' | 'missed';

export interface ScheduleStatus {
  morning: MedicationStatus;
  night: MedicationStatus;
}

const LOW_STOCK_THRESHOLD = 3;

export default function HomePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [medicationStatuses, setMedicationStatuses] = useState<Map<string, ScheduleStatus>>(new Map());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    const saved = window.localStorage.getItem('medicationScheduleStatuses');
    const savedDate = window.localStorage.getItem('medicationScheduleStatusesDate');
    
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
        window.localStorage.removeItem('medicationScheduleStatuses');
        window.localStorage.removeItem('medicationScheduleStatusesDate');
    }
  }, []);

  useEffect(() => {
    const today = startOfDay(new Date()).toISOString();
    window.localStorage.setItem('medicationScheduleStatusesDate', today);
    window.localStorage.setItem('medicationScheduleStatuses', JSON.stringify(Array.from(medicationStatuses.entries())));
  }, [medicationStatuses]);

  const updateStatus = useCallback((medicationId: string, schedule: 'morning' | 'night', newStatus: MedicationStatus) => {
    setMedicationStatuses(prev => {
      const newStatuses = new Map(prev);
      const currentStatus = newStatuses.get(medicationId) || { morning: 'pending', night: 'pending' };
      newStatuses.set(medicationId, { ...currentStatus, [schedule]: newStatus });
      return newStatuses;
    });
  }, []);
  
  const medicationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'medications'));
  }, [firestore, user]);

  const { data: medications, isLoading: loadingMedications } = useCollection<Medication>(medicationsQuery);

  const getMedStatus = useCallback((medId: string): ScheduleStatus => {
    return medicationStatuses.get(medId) || { morning: 'pending', night: 'pending' };
  }, [medicationStatuses]);


  const handleDoseMissed = useCallback((med: Medication, schedule: MedicationSchedule) => {
    updateStatus(med.id, schedule.toLowerCase() as 'morning' | 'night', 'missed');
  }, [updateStatus]);

  const { activeAlarm, dismissAlarm } = useAlarms(medications || [], handleDoseMissed, getMedStatus);
  
  const sortedMedications = useMemo(() => {
    if (!medications) return [];

    const getStatusOrder = (status: MedicationStatus) => {
        switch (status) {
            case 'pending': return 1;
            case 'missed': return 2;
            case 'taken': return 3;
            default: return 4;
        }
    }
    
    const isPending = (med: Medication) => {
        const statuses = getMedStatus(med.id);
        return (med.morningEnabled && statuses.morning === 'pending') || (med.nightEnabled && statuses.night === 'pending');
    }

    const filteredForDay = medications.filter(med => isSameDay(selectedDate, new Date())); // For now, only show today's meds

    return [...filteredForDay].sort((a, b) => {
        const aIsPending = isPending(a);
        const bIsPending = isPending(b);
        if (aIsPending && !bIsPending) return -1;
        if (!aIsPending && bIsPending) return 1;

        const aTime = a.morningTime || a.nightTime;
        const bTime = b.morningTime || b.nightTime;
        
        if (!aTime || !bTime) return 0;
        
        try {
            const timeA = parse(aTime, 'hh:mm a', new Date());
            const timeB = parse(bTime, 'hh:mm a', new Date());
            return timeA.getTime() - timeB.getTime();
        } catch (e) {
            return 0;
        }
    });
  }, [medications, selectedDate, getMedStatus]);

  const handleToggleTaken = useCallback((med: Medication, schedule: 'morning' | 'night') => {
    if (!user || !firestore) return;
    
    const currentStatuses = getMedStatus(med.id);
    
    if (currentStatuses[schedule] === 'pending') {
        updateStatus(med.id, schedule, 'taken');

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
            description: `${med.name} (${schedule}) has been recorded.`,
        });

        if (activeAlarm?.medication.id === med.id && activeAlarm.schedule.toLowerCase() === schedule) {
            dismissAlarm(false); // Don't mark as missed
        }
    }
  }, [user, firestore, toast, activeAlarm, dismissAlarm, updateStatus, getMedStatus]);
  
  const handleTakeFromNotification = useCallback((med: Medication, schedule: MedicationSchedule) => {
     if (!user || !firestore) return;

    const scheduleKey = schedule.toLowerCase() as 'morning' | 'night';
    updateStatus(med.id, scheduleKey, 'taken');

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
        description: `${med.name} (${schedule}) has been recorded.`,
    });
    dismissAlarm(false); // Don't mark as missed
  }, [user, firestore, toast, dismissAlarm, updateStatus]);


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
            {sortedMedications.map((med) => (
              <MedicationCard 
                key={med.id} 
                medication={med} 
                onToggleTaken={(schedule) => handleToggleTaken(med, schedule)}
                status={getMedStatus(med.id)}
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
          medication={activeAlarm.medication}
          schedule={activeAlarm.schedule}
          onTake={handleTakeFromNotification}
          onDismiss={() => dismissAlarm(true)} // Mark as missed on dismiss
        />
      )}
    </AppLayout>
  );
}

    