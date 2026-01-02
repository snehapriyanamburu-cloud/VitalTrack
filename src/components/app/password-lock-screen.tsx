'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldCheck, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { User } from 'lucide-react';

export default function PasswordLockScreen() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, profile, unlockApp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await unlockApp(password);
    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Unlock Failed',
        description: 'The password you entered is incorrect. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <Card className="w-full max-w-sm border-0 shadow-none">
        <CardHeader className="text-center items-center">
          <Avatar className="h-20 w-20 border-2 mb-4">
            <AvatarImage src={profile?.photoURL || ''} />
            <AvatarFallback>
              <User className="h-10 w-10 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
           <div className="flex items-center justify-center gap-2">
                <Heart className="w-8 h-8 text-destructive animate-heartbeat" fill="currentColor" />
                <CardTitle className="text-3xl font-bold text-primary font-headline">Welcome Back</CardTitle>
            </div>
          <CardDescription>Enter your password to unlock the app.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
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
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
              Unlock
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
