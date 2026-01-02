'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Medication, MedicationSchedule } from '@/lib/types';
import { format, parse } from 'date-fns';
import { useAuth } from './use-auth';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useToast } from './use-toast';
import { useFirestore } from '@/firebase';
import type { ScheduleStatus } from '@/app/home/page';

export interface ActiveAlarm {
  medication: Medication;
  schedule: MedicationSchedule;
}

const MISSED_DOSE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export function useAlarms(
  medications: Medication[], 
  onDoseMissed: (medication: Medication, schedule: MedicationSchedule) => void,
  getMedStatus: (medId: string) => ScheduleStatus,
) {
  const [activeAlarm, setActiveAlarm] = useState<ActiveAlarm | null>(null);
  const [activeTimers, setActiveTimers] = useState<Map<string, NodeJS.Timeout>>(new Map());

  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleMissedDose = useCallback(async (med: Medication, schedule: MedicationSchedule) => {
    // Check if it's already missed or taken
    const currentStatus = getMedStatus(med.id);
    if (currentStatus[schedule.toLowerCase() as 'morning' | 'night'] !== 'pending') {
      setActiveAlarm(null);
      return;
    }

    onDoseMissed(med, schedule);

    if (!user || !firestore) return;

    try {
        const missedDosesRef = collection(firestore, 'users', user.uid, 'medications', med.id, 'missedDoses');
        await addDoc(missedDosesRef, {
            medicationId: med.id,
            missedDateTime: Timestamp.now(),
            userId: user.uid,
            schedule: schedule,
        });

        const alertsRef = collection(firestore, 'users', user.uid, 'alerts');
        await addDoc(alertsRef, {
            userId: user.uid,
            medicationId: med.id,
            type: 'missed_dose',
            message: `You missed your ${schedule.toLowerCase()} dose of ${med.name}.`,
            createdAt: Timestamp.now(),
            isRead: false
        });

        toast({
            title: "Dose Missed",
            description: `You missed your ${schedule.toLowerCase()} dose of ${med.name}.`,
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
  }, [user, firestore, toast, onDoseMissed, getMedStatus]);

  const upcomingAlarms = useMemo(() => {
    const now = new Date();
    const alarms: { time: Date; medication: Medication; schedule: MedicationSchedule }[] = [];

    medications.forEach(med => {
      const medStatus = getMedStatus(med.id);
      
      if (med.morningEnabled && med.morningTime && medStatus.morning === 'pending') {
        try {
          const alarmTime = parse(med.morningTime, 'hh:mm a', new Date());
          if (alarmTime > now) {
            alarms.push({ time: alarmTime, medication: med, schedule: 'Morning' });
          }
        } catch(e) { console.error(e); }
      }
      if (med.nightEnabled && med.nightTime && medStatus.night === 'pending') {
        try {
          const alarmTime = parse(med.nightTime, 'hh:mm a', new Date());
          if (alarmTime > now) {
            alarms.push({ time: alarmTime, medication: med, schedule: 'Night' });
          }
        } catch(e) { console.error(e); }
      }
    });

    return alarms.sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [medications, getMedStatus]);


  useEffect(() => {
    // Clear all existing timers
    activeTimers.forEach(timeoutId => clearTimeout(timeoutId));
    const newTimers = new Map<string, NodeJS.Timeout>();

    if (upcomingAlarms.length > 0 && !activeAlarm) {
      upcomingAlarms.forEach(nextAlarm => {
        const timeToAlarm = nextAlarm.time.getTime() - new Date().getTime();
        
        if (timeToAlarm > 0) {
          const alarmId = `${nextAlarm.medication.id}-${nextAlarm.schedule}-${format(nextAlarm.time, 'yyyy-MM-dd-HH-mm')}`;

          if (!activeTimers.has(`alarm-${alarmId}`)) {
            const alarmTimeout = setTimeout(() => {
              setActiveAlarm({ medication: nextAlarm.medication, schedule: nextAlarm.schedule });
              
              const missedDoseTimeout = setTimeout(() => {
                handleMissedDose(nextAlarm.medication, nextAlarm.schedule);
              }, MISSED_DOSE_TIMEOUT);
              
              newTimers.set(`missed-${alarmId}`, missedDoseTimeout);
            }, timeToAlarm);
            
            newTimers.set(`alarm-${alarmId}`, alarmTimeout);
          }
        }
      });
    }
    
    setActiveTimers(newTimers);

    return () => {
      newTimers.forEach(timeoutId => clearTimeout(timeoutId));
    };

  }, [upcomingAlarms, handleMissedDose, activeAlarm]);


  const dismissAlarm = useCallback((markAsMissed: boolean) => {
    if (activeAlarm) {
        // Clear all timers related to the active alarm
        activeTimers.forEach((timeoutId, key) => {
            if(key.includes(activeAlarm.medication.id) && key.includes(activeAlarm.schedule)) {
                clearTimeout(timeoutId);
            }
        });
        const newTimers = new Map(activeTimers);
        newTimers.forEach((_, key) => {
             if(key.includes(activeAlarm.medication.id) && key.includes(activeAlarm.schedule)) {
                newTimers.delete(key);
            }
        });
        setActiveTimers(newTimers);

        if (markAsMissed) {
            handleMissedDose(activeAlarm.medication, activeAlarm.schedule);
        } else {
            setActiveAlarm(null);
        }
    }
  }, [activeAlarm, activeTimers, handleMissedDose]);

  return { activeAlarm, dismissAlarm };
}

    