'use client';

import { useAuth } from '@/hooks/use-auth';
import { Bell, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetTrigger } from '../ui/sheet';
import ProfileSheet from './profile-sheet';
import Link from 'next/link';
import Image from 'next/image';

export default function Header() {
  const { profile } = useAuth();

  return (
    <header className="bg-primary text-primary-foreground p-4 pb-20 rounded-b-3xl shadow-md relative overflow-hidden">
      
      {/* Decorative elements from image */}
      <div className="absolute -right-16 -top-10 opacity-20">
        <Image src="https://picsum.photos/seed/bottle/400/400" alt="deco" width={250} height={250} className="rounded-full" />
      </div>
       <div className="absolute -right-4 top-24 opacity-80 animate-pulse">
        <div className="w-16 h-8 rounded-full flex overflow-hidden shadow-lg transform -rotate-45 bg-white/20">
            <div className="w-1/2 bg-white/50"></div>
            <div className="w-1/2 bg-transparent"></div>
        </div>
      </div>
       <div className="absolute left-4 top-32 opacity-80 animate-pulse">
        <div className="w-12 h-6 rounded-full flex overflow-hidden shadow-lg transform rotate-45 bg-white/20">
            <div className="w-1/2 bg-white/50"></div>
            <div className="w-1/2 bg-transparent"></div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30">
                  <User className="h-6 w-6 text-primary-foreground" />
                </Button>
              </SheetTrigger>
              <ProfileSheet />
            </Sheet>
            <div>
              <p className="text-lg">Hello</p>
              <h1 className="text-2xl font-bold font-headline">{profile?.username || 'User'}</h1>
            </div>
        </div>
        <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30" asChild>
            <Link href="/alerts">
                <Bell className="h-6 w-6 text-primary-foreground" />
            </Link>
        </Button>
      </div>

      <div className="mt-6 relative z-10">
        <h2 className="text-3xl font-bold">CREATE <br/>NEW SCHEDULE</h2>
        <Button className="mt-4 bg-white text-primary hover:bg-white/90 rounded-full font-bold px-6" asChild>
            <Link href="/add-medication">Start</Link>
        </Button>
      </div>

    </header>
  );
}
