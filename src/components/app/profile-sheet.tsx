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
import { LogOut, User, Phone, Shield, Camera, Loader2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';


const presetAvatars = [
  'https://picsum.photos/seed/avatar1/200/200',
  'https://picsum.photos/seed/avatar2/200/200',
  'https://picsum.photos/seed/avatar3/200/200',
  'https://picsum.photos/seed/avatar4/200/200',
  'https://picsum.photos/seed/avatar5/200/200',
];

export default function ProfileSheet() {
  const { profile, signOut, updateUserProfile } = useAuth();
  const router = useRouter();
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(profile?.photoURL || null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    await signOut();
    router.push('/get-started');
  };

  const handleAvatarSave = async () => {
    if (!profile || !selectedAvatarUrl) return;
    setLoading(true);
    try {
        await updateUserProfile({ photoURL: selectedAvatarUrl });
        toast({ title: "Avatar Updated", description: "Your new avatar has been saved." });
    } catch(e) {
        toast({ title: "Error", description: "Could not update your avatar.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  }

  return (
    <SheetContent className="flex flex-col">
      <SheetHeader className="items-center text-center">
        <Dialog>
            <DialogTrigger asChild>
                <button className="relative group">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={profile?.photoURL} />
                        <AvatarFallback>
                            <Camera className="w-10 h-10 text-gray-400" />
                        </AvatarFallback>
                    </Avatar>
                     <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-10 h-10 text-white" />
                    </div>
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Choose Your Avatar</DialogTitle>
                </DialogHeader>
                <div className="flex justify-center gap-2 py-4">
                  {presetAvatars.map((url) => (
                    <button
                      type="button"
                      key={url}
                      onClick={() => setSelectedAvatarUrl(url)}
                      className={cn(
                        'rounded-full overflow-hidden w-16 h-16 border-2 transition-all',
                        selectedAvatarUrl === url ? 'border-primary ring-2 ring-primary' : 'border-transparent'
                      )}
                    >
                      <Image src={url} alt="Avatar" width={64} height={64} className="object-cover" />
                    </button>
                  ))}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                         <Button type="button" variant="secondary">
                            Cancel
                        </Button>
                    </DialogClose>
                    <DialogClose asChild>
                        <Button onClick={handleAvatarSave} disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : "Save"}
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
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
