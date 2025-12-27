'use client';

import { useAuth } from '@/hooks/use-auth';
import { format } from 'date-fns';
import { User } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetTrigger } from '../ui/sheet';
import ProfileSheet from './profile-sheet';
import { useEffect, useState } from 'react';

export default function Header() {
  const { profile } = useAuth();
  const [greeting, setGreeting] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting('Good Morning');
    } else if (hour < 18) {
      setGreeting('Good Afternoon');
    } else {
      setGreeting('Good Evening');
    }
    setCurrentDate(format(new Date(), 'EEEE, MMMM d'));
  }, []);

  return (
    <header className="bg-primary text-primary-foreground p-4 rounded-b-2xl shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg">{greeting}</p>
          <h1 className="text-2xl font-bold font-headline">{profile?.username || 'User'}</h1>
          <p className="text-sm opacity-90">{currentDate}</p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30">
              <User className="h-6 w-6 text-primary-foreground" />
            </Button>
          </SheetTrigger>
          <ProfileSheet />
        </Sheet>
      </div>
    </header>
  );
}
