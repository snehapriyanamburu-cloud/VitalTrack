'use client';

import { Dose, Medication, MissedDose } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import { format } from 'date-fns';
import { AlertTriangle } from 'lucide-react';

type MissedDoseWithMedication = MissedDose & { medication: Medication };

interface MissedDoseCardProps {
  dose: MissedDoseWithMedication;
}

export default function MissedDoseCard({ dose }: MissedDoseCardProps) {
  const formattedDateTime = dose.missedDateTime
    ? format(dose.missedDateTime.toDate(), 'MMM d, yyyy - hh:mm a')
    : 'N/A';

  return (
    <Card className="bg-destructive/10 border-destructive/50 shadow-sm">
      <CardContent className="p-4 flex items-center gap-4">
        <Image
          src={dose.medication.imageUrl}
          alt={dose.medication.name}
          width={56}
          height={56}
          className="rounded-lg object-cover"
          data-ai-hint={dose.medication.imageHint}
        />
        <div className="flex-grow">
          <h3 className="font-bold text-lg">{dose.medication.name}</h3>
          <p className="text-sm text-destructive font-semibold">{formattedDateTime}</p>
        </div>
        <AlertTriangle className="h-6 w-6 text-destructive" />
      </CardContent>
    </Card>
  );
}

    