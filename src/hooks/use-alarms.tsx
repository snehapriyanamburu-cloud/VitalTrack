'use client';

import { useState, useEffect, useCallback } from 'react';
import { Medication } from '@/lib/types';
import { format, parse, isSameDay } from 'date-fns';
import { useAuth } from './use-auth';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from './use-toast';

const MISSED_DOSE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export function useAlarms(medications: Medication[]) {
  const [activeAlarm, setActiveAlarm] = useState<Medication | null>(null);
  const [checkedAlarms, setCheckedAlarms] = useState<Set<string>>(new Set());
  const { user } = useAuth();
  const { toast } = useToast();

  const handleMissedDose = useCallback(async (med: Medication) => {
     if (!user) return;
     try {
        await addDoc(collection(db, "doses"), {
            userId: user.uid,
            medicationId: med.id,
            medicationName: med.name,
            medicationImageUrl: med.imageUrl,
            medicationImageHint: med.imageHint || '',
            scheduledAt: Timestamp.fromDate(new Date()), // This should be the actual scheduled time
            status: "Missed",
        });
        toast({
            title: "Dose Missed",
            description: `You missed your dose of ${med.name}.`,
            variant: "destructive",
        });
     } catch (error) {
        console.error("Error marking dose as missed: ", error);
        toast({
            title: "Error",
            description: "Could not record missed dose.",
            variant: "destructive",
        });
     } finally {
        setActiveAlarm(null);
     }
  }, [user, toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (activeAlarm) return;

      const now = new Date();
      const currentTime = format(now, 'HH:mm');

      for (const med of medications) {
        const alarmId = `${med.id}-${format(now, 'yyyy-MM-dd')}`;
        
        if (med.alarmTime === currentTime && !checkedAlarms.has(alarmId)) {
          setActiveAlarm(med);
          setCheckedAlarms(prev => new Set(prev).add(alarmId));
          
          const timeoutId = setTimeout(() => {
            handleMissedDose(med);
          }, MISSED_DOSE_TIMEOUT);
          
          return () => clearTimeout(timeoutId);
        }
      }
    }, 1000 * 30); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [medications, activeAlarm, checkedAlarms, handleMissedDose]);

  const dismissAlarm = () => {
    setActiveAlarm(null);
  };

  return { activeAlarm, dismissAlarm };
}
