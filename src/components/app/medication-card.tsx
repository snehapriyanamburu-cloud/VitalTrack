'use client';

import type { Medication } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import Link from 'next/link';
import { format, parse } from 'date-fns';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Check, X } from 'lucide-react';
import type { MedicationStatus } from '@/app/home/page';

interface MedicationCardProps {
  medication: Medication;
  isNext?: boolean;
  onToggleTaken: () => void;
  status: MedicationStatus;
}

export default function MedicationCard({ medication, isNext, onToggleTaken, status }: MedicationCardProps) {
  const formatTime = (time: string) => {
    try {
      // Assuming time is "HH:mm"
      const date = parse(time, 'HH:mm', new Date());
      return format(date, 'hh:mm a');
    } catch {
      return 'Invalid time';
    }
  };

  const statusStyles = {
    taken: 'bg-green-100 border-green-300 text-green-700',
    missed: 'bg-red-100 border-red-300 text-red-700',
    pending: 'bg-gray-100 border-gray-300 text-gray-500',
  }
  
  return (
      <Card className={cn(
          "transition-all shadow-sm hover:shadow-md w-full",
          isNext && "transform scale-105 shadow-xl bg-white",
          !isNext && "bg-card"
        )}>
          <CardContent className="p-3 flex items-center gap-4">
             <Link href={`/medication/${medication.id}`} passHref>
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Image
                    src={medication.imageUrl}
                    alt={medication.name}
                    width={56}
                    height={56}
                    className="rounded-lg object-contain"
                    data-ai-hint={medication.imageHint}
                    />
                </div>
            </Link>

            <Link href={`/medication/${medication.id}`} passHref className="flex-grow">
                <div>
                    <h3 className={cn("font-bold text-lg", !isNext && "text-card-foreground")}>{medication.name}</h3>
                    <p className="text-sm text-gray-500">{medication.pillsPerDose} Capsule</p>
                </div>
            </Link>

            <div className="flex items-center gap-4">
                <div className="text-right">
                    <p className={cn("font-bold text-lg", isNext ? "text-primary" : "text-card-foreground")}>{formatTime(medication.alarmTime)}</p>
                </div>

                <div className={cn("w-10 h-10 rounded-lg border-2 flex items-center justify-center", statusStyles[status])}>
                    {status === 'taken' && <Check className="w-6 h-6" />}
                    {status === 'missed' && <X className="w-6 h-6" />}
                </div>

                <Button onClick={onToggleTaken} size="icon" variant={status === 'taken' ? 'default' : 'outline'} className="w-12 h-12">
                    <Check className="w-6 h-6" />
                </Button>
            </div>

          </CardContent>
        </Card>
  );
}
