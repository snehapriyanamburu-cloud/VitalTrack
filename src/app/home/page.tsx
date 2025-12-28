'use client';

import AppLayout from '@/components/app/app-layout';
import Header from '@/components/app/home-header';
import MedicationCard from '@/components/app/medication-card';
import { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Loader2 } from 'lucide-react';
import FullScreenNotification from '@/components/app/full-screen-notification';
import { useAlarms } from '@/hooks/use-alarms';
import { useToast } from '@/hooks/use-toast';
import { isToday, parse, startOfDay, eachDayOfInterval, startOfWeek, endOfWeek, format, isSameDay } from 'date-fns';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export type MedicationStatus = 'pending' | 'taken' | 'missed';

const DaySelector = ({ selectedDate, onDateChange }: { selectedDate: Date, onDateChange: (date: Date) => void }) => {
    const today = new Date();
    const week = eachDayOfInterval({
        start: startOfWeek(today, { weekStartsOn: 1 }), // Monday
        end: endOfWeek(today, { weekStartsOn: 1 }),
    });

    return (
        <Card className="shadow-md">
            <div className="p-4">
                <div className="flex justify-between items-center">
                    {week.map((day) => (
                        <div
                            key={day.toString()}
                            onClick={() => onDateChange(day)}
                            className={cn(
                                "flex flex-col items-center justify-center w-10 h-14 rounded-lg cursor-pointer transition-colors",
                                isSameDay(day, selectedDate) && "bg-primary text-primary-foreground"
                            )}
                        >
                            <span className="text-xs font-medium">{format(day, 'E')}</span>
                            <span className="font-bold text-lg">{format(day, 'd')}</span>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
};


export default function HomePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [medicationStatuses, setMedicationStatuses] = useState<Map<string, MedicationStatus>>(new Map());
  const [lastStatusResetDate, setLastStatusResetDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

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

  useEffect(() => {
    if (!medications || !user) return;
    const unsubscribers = medications.map(med => {
        const missedDosesRef = collection(firestore, 'users', user.uid, 'medications', med.id, 'missedDoses');
        return onSnapshot(missedDosesRef, (snapshot) => {
            snapshot.docs.forEach(doc => {
                const missedDose = doc.data();
                if (missedDose.missedDateTime) {
                    const missedDate = missedDose.missedDateTime.toDate();
                    if (isToday(missedDate)) {
                        setMedicationStatuses(prev => {
                            const newStatuses = new Map(prev);
                            if (newStatuses.get(missedDose.medicationId) !== 'taken') {
                                newStatuses.set(missedDose.medicationId, 'missed');
                            }
                            return newStatuses;
                        });
                    }
                }
            });
        });
    });

    return () => unsubscribers.forEach(unsub => unsub());
  }, [medications, user, firestore]);


  const { activeAlarm, dismissAlarm } = useAlarms(medications || []);
  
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
    if (!user) return;
    
    const currentStatus = medicationStatuses.get(med.id) || 'pending';
    const newStatus = currentStatus === 'taken' ? 'pending' : 'taken';
    
    setMedicationStatuses(prev => {
        const newStatuses = new Map(prev);
        newStatuses.set(med.id, newStatus);
        return newStatuses;
    });

    if (newStatus === 'taken') {
        toast({
            title: 'Dose Marked as Taken',
            description: `${med.name} has been recorded.`,
        });
    } else {
        toast({
            title: 'Dose Marked as Pending',
            description: `${med.name} dose status reset.`,
        });
    }

    if (activeAlarm?.id === med.id) {
        dismissAlarm();
    }
  }, [user, toast, activeAlarm, dismissAlarm, medicationStatuses]);
  
  const handleTakeFromNotification = useCallback((med: Medication) => {
    setMedicationStatuses(prev => {
        const newStatuses = new Map(prev);
        newStatuses.set(med.id, 'taken');
        return newStatuses;
    });
    toast({
        title: 'Dose Marked as Taken',
        description: `${med.name} has been recorded.`,
    });
    dismissAlarm();
  }, [toast, dismissAlarm]);


  return (
    <AppLayout>
      <Header />
      <div className="p-4 space-y-4 -mt-16">
        <DaySelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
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
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg bg-background/50">
            <p className="font-semibold">No medications scheduled.</p>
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
