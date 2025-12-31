'use client';

import { useAuth } from '@/hooks/use-auth';
import { User } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetTrigger } from '../ui/sheet';
import ProfileSheet from './profile-sheet';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { format } from 'date-fns';
import { PillIcon } from './pill-icon';

export default function Header() {
  const { profile } = useAuth();
  const today = new Date();

  return (
    <header className="bg-primary text-primary-foreground p-4 pb-12 rounded-b-3xl shadow-md relative overflow-hidden">
      
      {/* Decorative elements */}
      <PillIcon className="absolute -right-8 -top-8 w-24 h-12 transform rotate-45 opacity-20" />
      <PillIcon className="absolute left-4 top-32 w-16 h-8 transform rotate-45 opacity-50" />
      <PillIcon className="absolute right-8 top-24 w-12 h-6 transform -rotate-45 opacity-70" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 bg-transparent hover:bg-white/10 p-0">
                  <Avatar className="h-12 w-12 border-2 border-white/50">
                    <AvatarImage src={profile?.photoURL} />
                    <AvatarFallback className="bg-primary/50">
                      <User className="h-6 w-6 text-primary-foreground" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </SheetTrigger>
              <ProfileSheet />
            </Sheet>
            <div>
              <p className="text-lg">Hello</p>
              <h1 className="text-2xl font-bold font-headline">{profile?.username || 'User'}</h1>
            </div>
        </div>
         <div className="text-right">
            <p className="font-semibold text-lg">{format(today, 'MMMM')}</p>
            <p className="text-4xl font-bold font-headline">{format(today, 'd')}</p>
        </div>
      </div>

    </header>
  );
}
