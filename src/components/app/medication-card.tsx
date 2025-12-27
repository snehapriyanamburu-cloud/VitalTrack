'use client';

import type { Medication } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import Link from 'next/link';
import { Clock, Check, X } from 'lucide-react';
import { format, parse } from 'date-fns';
import { cn } from '@/lib/utils';
import type { MedicationStatus } from '@/app/home/page';

interface MedicationCardProps {
  medication: Medication;
  status: MedicationStatus;
  onToggleTaken: () => void;
}

const statusIcons = {
  taken: <Check className="h-5 w-5 text-white" />,
  missed: <X className="h-5 w-5 text-white" />,
  pending: null,
};

const statusColors = {
  taken: 'bg-green-500 border-green-600',
  missed: 'bg-destructive border-red-700',
  pending: 'bg-gray-200 border-gray-300',
};


export default function MedicationCard({ medication, status, onToggleTaken }: MedicationCardProps) {
  const formatTime = (time: string) => {
    try {
      // Assuming time is "HH:mm"
      const date = parse(time, 'HH:mm', new Date());
      return format(date, 'hh:mm a');
    } catch {
      return 'Invalid time';
    }
  };
  
  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // If the click is on the status button, don't navigate
    if ((e.target as HTMLElement).closest('[data-element="status-button"]')) {
      e.preventDefault();
      onToggleTaken();
    }
  };

  return (
    <div onClick={handleCardClick} className="cursor-pointer">
      <Card className={cn(
          "transition-all shadow-sm hover:shadow-md",
          status === 'taken' && "bg-gray-100 opacity-70"
        )}>
          <CardContent className="p-3 flex items-center gap-4">
            <Link href={`/medication/${medication.id}`} passHref>
                <Image
                src={medication.imageUrl}
                alt={medication.name}
                width={64}
                height={64}
                className="rounded-lg object-cover"
                data-ai-hint={medication.imageHint}
                />
            </Link>

            <Link href={`/medication/${medication.id}`} passHref className="flex-grow">
                <div >
                    <h3 className={cn("font-bold text-lg", status === 'taken' && "line-through text-gray-500")}>{medication.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(medication.alarmTime)}</span>
                    </div>
                </div>
            </Link>

            <div className="text-right flex items-center gap-4">
                 <p className="text-sm text-gray-500 hidden sm:block">{medication.schedule}</p>
                 <button
                    data-element="status-button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleTaken();
                    }}
                    className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-md border-2 transition-all',
                        statusColors[status]
                    )}
                    >
                    {statusIcons[status]}
                </button>
            </div>

          </CardContent>
        </Card>
    </div>
  );
}
