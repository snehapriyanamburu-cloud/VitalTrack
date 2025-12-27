'use client';

import { Medication } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import Link from 'next/link';
import { Clock, CheckCircle } from 'lucide-react';
import { format, parse } from 'date-fns';
import { cn } from '@/lib/utils';

interface MedicationCardProps {
  medication: Medication;
  isTaken?: boolean;
}

export default function MedicationCard({ medication, isTaken = false }: MedicationCardProps) {
  const formatTime = (time: string) => {
    try {
      // Assuming time is "HH:mm"
      const date = parse(time, 'HH:mm', new Date());
      return format(date, 'hh:mm a');
    } catch {
      return 'Invalid time';
    }
  };

  return (
    <Link href={`/medication/${medication.id}`} passHref>
        <Card className={cn(
          "transition-all shadow-sm",
          isTaken ? "bg-gray-100 hover:bg-gray-200 opacity-60" : "hover:bg-gray-50 hover:shadow-md"
        )}>
          <CardContent className="p-4 flex items-center gap-4">
            <Image
              src={medication.imageUrl}
              alt={medication.name}
              width={64}
              height={64}
              className="rounded-lg object-cover"
              data-ai-hint={medication.imageHint}
            />
            <div className="flex-grow">
              <h3 className={cn("font-bold text-lg", isTaken && "line-through text-gray-500")}>{medication.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                {isTaken ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-green-600 font-semibold">Taken</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(medication.alarmTime)}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
                <p className="text-sm text-gray-500">{medication.schedule}</p>
            </div>
          </CardContent>
        </Card>
    </Link>
  );
}
