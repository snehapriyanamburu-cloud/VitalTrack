'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PillIcon } from '@/components/app/pill-icon';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export default function GetStartedPage() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center p-4 overflow-hidden">
      <PillIcon className="absolute -top-10 -left-10 w-32 h-16 transform -rotate-45 opacity-50 animate-glow" />
      <PillIcon className="absolute -bottom-10 -right-10 w-32 h-16 transform -rotate-45 opacity-50 animate-glow" />
      
      <Card className="w-full max-w-sm text-center border-0 shadow-none bg-transparent">
        <CardHeader className="items-center">
           <div className="flex items-center justify-center gap-2">
              <Heart className="w-12 h-12 text-destructive animate-heartbeat" fill="currentColor" />
              <CardTitle className="text-5xl font-bold text-primary font-headline">VitalTrack</CardTitle>
            </div>
            <svg 
                viewBox="0 0 100 20" 
                xmlns="http://www.w3.org/2000/svg"
                className="w-48 h-8 text-destructive opacity-80 mt-2"
            >
                <path 
                    d="M 0 10 L 20 10 L 25 5 L 35 15 L 45 2 L 55 18 L 60 10 L 100 10" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round"
                    className="animate-draw-line"
                />
            </svg>
          <CardDescription className="text-lg mt-4">Because every dose matters.</CardDescription>
        </CardHeader>
        <CardContent className="my-8">
            <p className="text-muted-foreground">
                Your personal medication companion. <br/> Never miss a dose again.
            </p>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <Button asChild size="lg" className="w-full h-14 text-lg">
            <Link href="/create-profile">Get Started</Link>
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
