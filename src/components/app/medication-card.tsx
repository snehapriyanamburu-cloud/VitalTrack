'use client';

import type { Medication } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Check, X, Clock } from 'lucide-react';
import type { MedicationStatus, ScheduleStatus } from '@/app/home/page';

interface MedicationCardProps {
  medication: Medication;
  onToggleTaken: (schedule: 'morning' | 'night') => void;
  status: ScheduleStatus;
}

const ScheduleButton = ({
  schedule,
  time,
  status,
  onClick,
}: {
  schedule: 'Morning' | 'Night',
  time: string,
  status: MedicationStatus,
  onClick: () => void,
}) => {
  const isTaken = status === 'taken';
  const isMissed = status === 'missed';
  const isDisabled = isTaken || isMissed;
  
  return (
    <div className="flex items-center gap-2">
      <div className={cn(
        "text-xs font-semibold px-2 py-1 rounded w-28 text-center",
        schedule === 'Morning' ? "bg-amber-200 text-amber-800" : "bg-indigo-200 text-indigo-800"
      )}>
        {schedule}: {time}
      </div>
      <Button
        onClick={onClick}
        size="icon"
        variant={isTaken ? 'default' : 'outline'}
        className={cn(
          "w-10 h-10",
          isMissed && 'bg-destructive/10 border-destructive/50 hover:bg-destructive/20'
        )}
        disabled={isDisabled}
      >
        {isTaken && <Check className="w-5 h-5" />}
        {isMissed && <X className="w-5 h-5 text-destructive" />}
        {!isDisabled && <Clock className="w-5 h-5 text-muted-foreground" />}
      </Button>
    </div>
  );
};

export default function MedicationCard({ medication, onToggleTaken, status }: MedicationCardProps) {
  return (
    <Card className={cn(
      "transition-all shadow-sm hover:shadow-md w-full",
      (status.morning === 'missed' || status.night === 'missed') && 'bg-red-50/50'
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

        <div className="flex-grow space-y-2">
          <Link href={`/medication/${medication.id}`} passHref>
            <div>
              <h3 className="font-bold text-lg text-card-foreground">{medication.name}</h3>
              <p className="text-sm text-gray-500">{medication.pillsPerDose} Capsule(s)</p>
            </div>
          </Link>
        </div>

        <div className="flex flex-col items-end gap-2">
          {medication.morningEnabled && medication.morningTime && (
            <ScheduleButton
              schedule="Morning"
              time={medication.morningTime}
              status={status.morning}
              onClick={() => onToggleTaken('morning')}
            />
          )}
          {medication.nightEnabled && medication.nightTime && (
            <ScheduleButton
              schedule="Night"
              time={medication.nightTime}
              status={status.night}
              onClick={() => onToggleTaken('night')}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

    