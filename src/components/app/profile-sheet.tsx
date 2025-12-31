'use client';

import {
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Separator } from '../ui/separator';
import { LogOut, User, Phone, Shield, Camera } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

export default function ProfileSheet() {
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push('/get-started');
  };

  return (
    <SheetContent className="flex flex-col">
      <SheetHeader className="items-center text-center">
        <Avatar className="w-24 h-24">
            <AvatarImage src={profile?.photoURL} />
            <AvatarFallback>
                <Camera className="w-10 h-10 text-gray-400" />
            </AvatarFallback>
        </Avatar>
        <SheetTitle className="font-headline text-2xl pt-2">{profile?.username}</SheetTitle>
        <SheetDescription>Your personal and caretaker information.</SheetDescription>
      </SheetHeader>
      <ScrollArea className="flex-grow pr-6">
        <div className="py-6 space-y-6">
            <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Patient Details</h4>
                <div className="grid gap-2">
                    <Label htmlFor="username">Name</Label>
                    <Input id="username" value={profile?.username || ''} readOnly />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" value={profile?.phoneNumber || ''} readOnly />
                </div>
            </div>
            
            <Separator />

            <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2"><Shield className="w-5 h-5 text-primary"/> Caretaker Details</h4>
                <div className="grid gap-2">
                    <Label htmlFor="caretakerName">Name</Label>
                    <Input id="caretakerName" value={profile?.caretakerName || ''} readOnly />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="caretakerPhone">Phone Number</Label>
                    <Input id="caretakerPhone" value={profile?.caretakerPhoneNumber || ''} readOnly />
                </div>
            </div>
        </div>
      </ScrollArea>
      <SheetFooter className="mt-auto pt-6">
        <Button variant="destructive" className="w-full" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </SheetFooter>
    </SheetContent>
  );
}
