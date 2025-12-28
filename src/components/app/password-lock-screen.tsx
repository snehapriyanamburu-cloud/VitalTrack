'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PillIcon } from './pill-icon';

interface PasswordLockScreenProps {
  onUnlock: () => void;
}

export default function PasswordLockScreen({ onUnlock }: PasswordLockScreenProps) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, signIn } = useAuth();
  const { toast } = useToast();

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      toast({
        title: 'Error',
        description: 'No email associated with this account.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    try {
      await signIn(user.email, password);
      onUnlock();
    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Incorrect Password',
        description: 'The password you entered is incorrect. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center p-4">
      <PillIcon className="absolute top-8 left-8 transform -rotate-45 animate-pill-rotate" />
      <PillIcon className="absolute bottom-8 right-8 transform rotate-[135deg] animate-pill-rotate-reverse" />
      
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
            <div className="flex items-center justify-center gap-3">
              <Heart className="w-10 h-10 text-destructive animate-heartbeat" fill="currentColor" />
              <h1 className="text-4xl font-bold text-primary font-headline">VitalTrack</h1>
            </div>
            <p className="text-muted-foreground mt-2">Because every dose matters.</p>
        </div>
        
        <p className="text-center text-muted-foreground mb-4">Enter your password to unlock.</p>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-center text-lg"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Unlock'}
          </Button>
        </form>
      </div>
    </div>
  );
}
