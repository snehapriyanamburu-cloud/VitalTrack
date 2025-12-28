'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
    <div className="flex h-full flex-col items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center items-center">
            <Heart className="w-16 h-16 text-destructive animate-pulse" fill="currentColor" />
            <CardTitle className="text-3xl font-bold text-primary font-headline mt-2">VitalTrack</CardTitle>
          <CardDescription className="pt-4">Enter your password to unlock the app.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Unlock'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
