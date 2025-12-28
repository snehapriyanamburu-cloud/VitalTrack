'use client';

import { cn } from '@/lib/utils';

export function PillIcon({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'w-16 h-8 rounded-full flex overflow-hidden shadow-lg animate-glow',
        className
      )}
    >
      <div className="w-1/2 bg-primary"></div>
      <div className="w-1/2 bg-white"></div>
    </div>
  );
}
