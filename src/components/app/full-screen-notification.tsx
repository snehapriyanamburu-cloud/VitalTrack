'use client';

import { Medication } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

interface FullScreenNotificationProps {
  medication: Medication;
  onTake: (medication: Medication) => void;
  onDismiss: () => void;
}

const TIMEOUT_DURATION = 5 * 60 * 1000; // 5 minutes

export default function FullScreenNotification({ medication, onTake, onDismiss }: FullScreenNotificationProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => Math.max(0, prev - (100 / (TIMEOUT_DURATION / 1000))));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Simple sound simulation
  useEffect(() => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4 note
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1);
    
    const alarmInterval = setInterval(() => {
        const osc = audioContext.createOscillator();
        const gn = audioContext.createGain();
        osc.connect(gn);
        gn.connect(audioContext.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, audioContext.currentTime);
        gn.gain.setValueAtTime(0.5, audioContext.currentTime);
        gn.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.5);
        osc.start();
        osc.stop(audioContext.currentTime + 0.5);
    }, 2000);

    return () => {
      clearInterval(alarmInterval);
      audioContext.close();
    };
  }, []);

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
          <CardDescription className="text-lg">It&apos;s time for your medication.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-center">
          <p><span className="font-semibold">Dose:</span> {medication.pillsPerDose} pill(s)</p>
          <p><span className="font-semibold">Instructions:</span> {medication.reminderType}</p>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button size="lg" className="w-full h-16 text-xl" onClick={() => onTake(medication)}>
            <Check className="mr-2 h-8 w-8" /> Taken
          </Button>
          <Progress value={progress} className="h-2" />
        </CardFooter>
      </Card>
    </div>
  );
}
