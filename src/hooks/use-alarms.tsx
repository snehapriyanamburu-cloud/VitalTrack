'use client';

import { useState, useEffect, useCallback } from 'react';
import { Medication } from '@/lib/types';
import { format } from 'date-fns';
import { useAuth } from './use-auth';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useToast } from './use-toast';
import { useFirestore } from '@/firebase';

const MISSED_DOSE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export function useAlarms(medications: Medication[], onDoseMissed: (medication: Medication) => void) {
  const [activeAlarm, setActiveAlarm] = useState<Medication | null>(null);
  const [activeTimers, setActiveTimers] = useState<Map<string, NodeJS.Timeout>>(new Map());

  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleMissedDose = useCallback(async (med: Medication) => {
    onDoseMissed(med);

    if (!user || !firestore) return;

    try {
        const missedDosesRef = collection(firestore, 'users', user.uid, 'medications', med.id, 'missedDoses');
        await addDoc(missedDosesRef, {
            medicationId: med.id,
            missedDateTime: Timestamp.now(),
            userId: user.uid,
        });

        const alertsRef = collection(firestore, 'users', user.uid, 'alerts');
        await addDoc(alertsRef, {
            userId: user.uid,
            medicationId: med.id,
            type: 'missed_dose',
            message: `You missed your dose of ${med.name}.`,
            createdAt: Timestamp.now(),
            isRead: false
        });

        toast({
            title: "Dose Missed",
            description: `You missed your dose of ${med.name}.`,
            variant: "destructive",
        });
    } catch (error) {
        console.error("Error creating missed dose artifacts: ", error);
        toast({
            title: "Error",
            description: "Could not record missed dose.",
            variant: "destructive",
        });
    } finally {
        setActiveAlarm(null);
    }
  }, [user, firestore, toast, onDoseMissed]);

  useEffect(() => {
    const alarmCheckInterval = setInterval(() => {
        if (activeAlarm) return;

        const now = new Date();
        const currentTime = format(now, 'HH:mm');

        medications.forEach(med => {
            const alarmId = `${med.id}-${format(now, 'yyyy-MM-dd')}`;
            
            if (med.alarmTime === currentTime && !activeTimers.has(alarmId)) {
                setActiveAlarm(med);
                
                const timeoutId = setTimeout(() => {
                    handleMissedDose(med);
                    setActiveTimers(prev => {
                        const newTimers = new Map(prev);
                        newTimers.delete(alarmId);
                        return newTimers;
                    });
                }, MISSED_DOSE_TIMEOUT);

                setActiveTimers(prev => new Map(prev).set(alarmId, timeoutId));
            }
        });
    }, 1000 * 10); // Check every 10 seconds for simplicity

    return () => {
        clearInterval(alarmCheckInterval);
        // Clear all timers when the component unmounts
        activeTimers.forEach(timeoutId => clearTimeout(timeoutId));
    };
  }, [medications, activeAlarm, activeTimers, handleMissedDose]);

  const dismissAlarm = useCallback((markAsMissed: boolean) => {
    if (activeAlarm) {
        const now = new Date();
        const alarmId = `${activeAlarm.id}-${format(now, 'yyyy-MM-dd')}`;
        const timeoutId = activeTimers.get(alarmId);
        
        if (timeoutId) {
            clearTimeout(timeoutId);
            setActiveTimers(prev => {
                const newTimers = new Map(prev);
                newTimers.delete(alarmId);
                return newTimers;
            });
        }

        if (markAsMissed) {
            handleMissedDose(activeAlarm);
        } else {
            setActiveAlarm(null);
        }
    }
  }, [activeAlarm, activeTimers, handleMissedDose]);

  return { activeAlarm, dismissAlarm };
}
