'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { Fingerprint, Loader2, Heart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn, user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/home');
    }
  }, [user, authLoading, router]);


  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      router.push('/home');
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Login Failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleBiometric = () => {
    toast({
        title: "Biometric Login",
        description: "This feature would use your device's biometric authentication.",
      });
  }

  if (authLoading || (!authLoading && user)) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-4">
       <div className="mb-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/get-started">
            <ArrowLeft />
          </Link>
        </Button>
      </div>
      <div className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-sm border-0 shadow-none">
            <CardHeader className="text-center items-center">
            <div className="flex items-center justify-center gap-3">
                <Heart className="w-10 h-10 text-destructive animate-heartbeat" fill="currentColor" />
                <CardTitle className="text-4xl font-bold text-primary font-headline">Welcome Back</CardTitle>
                </div>
            <CardDescription>Log in to manage your schedule.</CardDescription>
            </CardHeader>
            <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="patient@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                </div>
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
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Login'}
                </Button>
            </form>
            <div className="my-4 flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="mx-4 text-xs text-gray-500">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleBiometric}>
                <Fingerprint className="mr-2 h-5 w-5" />
                Use Fingerprint
            </Button>
            </CardContent>
            <CardFooter className="flex justify-center text-sm">
            <p>
                Don&apos;t have an account?{' '}
                <Link href="/create-profile" className="font-semibold text-primary hover:underline">
                Sign up
                </Link>
            </p>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
