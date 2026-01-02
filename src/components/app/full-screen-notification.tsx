'use client';

import { Medication, MedicationSchedule } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface FullScreenNotificationProps {
  medication: Medication;
  schedule: MedicationSchedule;
  onTake: (medication: Medication, schedule: MedicationSchedule) => void;
  onDismiss: () => void;
}

const TIMEOUT_DURATION = 5 * 60 * 1000; // 5 minutes

export default function FullScreenNotification({ medication, schedule, onTake, onDismiss }: FullScreenNotificationProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => Math.max(0, prev - (100 / (TIMEOUT_DURATION / 1000))));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Simple sound simulation
  useEffect(() => {
    let audioContext: AudioContext;
    let alarmInterval: NodeJS.Timeout;

    const initAudio = () => {
      if (!audioContext || audioContext.state === 'closed') {
         audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const playSound = () => {
          if (audioContext.state === 'suspended') {
              audioContext.resume();
          }
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);

          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(660, audioContext.currentTime);
          gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.5);

          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.5);
      }

      playSound();
      alarmInterval = setInterval(playSound, 2000);
    }

    initAudio();

    return () => {
      if (alarmInterval) clearInterval(alarmInterval);
      if (audioContext && audioContext.state !== 'closed') {
        audioContext.close();
      }
    };
  }, []);
  
  const handleTake = () => {
      onTake(medication, schedule);
  }
  
  const handleDismiss = () => {
      onDismiss();
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center">
      <Card className="w-full max-w-sm m-4 shadow-2xl border-primary border-2">
        <CardHeader className="text-center items-center">
            <Image
                src={medication.imageUrl}
                alt={medication.name}
                width={128}
                height={128}
                className="rounded-full object-cover border-4 border-white shadow-lg"
                data-ai-hint={medication.imageHint}
            />
          <CardTitle className="text-3xl font-bold mt-4">{medication.name}</CardTitle>
          <CardDescription className="text-lg">It&apos;s time for your {schedule.toLowerCase()} medication.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-center">
          <p><span className="font-semibold">Dose:</span> {medication.pillsPerDose} pill(s)</p>
          <p><span className="font-semibold">Time:</span> {schedule === 'Morning' ? medication.morningTime : medication.nightTime}</p>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button size="lg" className="w-full h-16 text-xl" onClick={handleTake}>
            <Check className="mr-2 h-8 w-8" /> Taken
          </Button>
           <Button size="lg" variant="ghost" className="w-full" onClick={handleDismiss}>
            Dismiss
          </Button>
          <Progress value={progress} className="h-2" />
        </CardFooter>
      </Card>
    </div>
  );
}

    