'use client';

import type { Medication } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent } from '../ui/card';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Check, X } from 'lucide-react';
import type { MedicationStatus } from '@/app/home/page';

interface MedicationCardProps {
  medication: Medication;
  onToggleTaken: () => void;
  status: MedicationStatus;
}

export default function MedicationCard({ medication, onToggleTaken, status }: MedicationCardProps) {
  const isTaken = status === 'taken';

  return (
    <Card className={cn(
        "transition-all shadow-sm hover:shadow-md w-full",
        status === 'missed' && 'bg-red-100/50 border-red-200'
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

          <div className="flex-grow">
              <Link href={`/medication/${medication.id}`} passHref>
                  <div>
                      <h3 className="font-bold text-lg text-card-foreground">{medication.name}</h3>
                      <p className="text-sm text-gray-500">{medication.pillsPerDose} Capsule</p>
                  </div>
              </Link>
              <div className="flex items-center gap-2 mt-2">
                  {medication.morningEnabled && medication.morningTime && (
                      <div className="text-xs font-semibold bg-gray-200 text-gray-700 px-2 py-1 rounded">
                          Morning: {medication.morningTime}
                      </div>
                  )}
                  {medication.nightEnabled && medication.nightTime && (
                      <div className="text-xs font-semibold bg-gray-800 text-white px-2 py-1 rounded">
                          Night: {medication.nightTime}
                      </div>
                  )}
              </div>
          </div>

          <div className="flex items-center gap-4">
              <Button 
                  onClick={onToggleTaken} 
                  size="icon" 
                  variant={isTaken ? 'default' : 'outline'} 
                  className="w-12 h-12"
                  disabled={isTaken || status === 'missed'}
              >
                 {status === 'taken' && <Check className="w-6 h-6" />}
                 {status === 'missed' && <X className="w-6 h-6 text-destructive" />}
              </Button>
          </div>

        </CardContent>
      </Card>
  );
}
