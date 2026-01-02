'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import ImageUpload from '@/components/app/image-upload';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { FirebaseError } from 'firebase/app';

const presetAvatars = [
  'https://picsum.photos/seed/avatar1/200/200',
  'https://picsum.photos/seed/avatar2/200/200',
  'https://picsum.photos/seed/avatar3/200/200',
  'https://picsum.photos/seed/avatar4/200/200',
  'https://picsum.photos/seed/avatar5/200/200',
];

export default function CreateProfilePage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [caretakerName, setCaretakerName] = useState('');
  const [caretakerPhoneNumber, setCaretakerPhoneNumber] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      setSelectedAvatarUrl(null); // Deselect preset avatar if file is uploaded
    }
  };

  const handleAvatarSelect = (url: string) => {
    setSelectedAvatarUrl(url);
    setImagePreview(url);
    setImageFile(null); // Deselect file if preset avatar is chosen
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (password.length < 6) {
        toast({
            title: "Password too short",
            description: "Password should be at least 6 characters.",
            variant: "destructive",
        });
        setLoading(false);
        return;
    }
    
    try {
      let photoURL: string | undefined = selectedAvatarUrl || undefined;

      if (imageFile) {
        const storage = getStorage();
        const storageRef = ref(storage, `profile-pictures/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(storageRef, imageFile);
        photoURL = await getDownloadURL(snapshot.ref);
      }

      await signUp(email, password, { username, phoneNumber, caretakerName, caretakerPhoneNumber, photoURL });
      router.push('/home');
    } catch (error: any) {
      console.error(error);
      if (error instanceof FirebaseError && error.code === 'auth/email-already-in-use') {
        toast({
          title: "Sign up failed",
          description: "An account with this email address already exists.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sign up failed",
          description: error.message || "Could not create your account. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col p-4">
       <div className="mb-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/get-started">
            <ArrowLeft />
          </Link>
        </Button>
      </div>
      <div className="flex-grow overflow-y-auto">
        <Card className="w-full border-0 shadow-none">
          <CardHeader>
            <CardTitle className="text-2xl font-bold font-headline">Create Your Profile</CardTitle>
            <CardDescription>This information will be used to manage your medication reminders.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <ImageUpload onImageChange={handleImageChange} initialPreview={imagePreview} />
              
              <div className="space-y-2">
                <Label className="text-center block">Or choose an avatar</Label>
                <div className="flex justify-center gap-2">
                  {presetAvatars.map((url) => (
                    <button
                      type="button"
                      key={url}
                      onClick={() => handleAvatarSelect(url)}
                      className={cn(
                        'rounded-full overflow-hidden w-14 h-14 border-2 transition-all',
                        selectedAvatarUrl === url ? 'border-primary ring-2 ring-primary' : 'border-transparent'
                      )}
                    >
                      <Image src={url} alt="Avatar" width={56} height={56} className="object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Your Name (Patient)</Label>
                <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Your Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Your Phone Number</Label>
                <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
              </div>
               <div className="space-y-2">
                <Label htmlFor="caretakerName">Caretaker&apos;s Name</Label>
                <Input id="caretakerName" value={caretakerName} onChange={(e) => setCaretakerName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="caretakerPhoneNumber">Caretaker&apos;s Phone Number</Label>
                <Input id="caretakerPhoneNumber" type="tel" value={caretakerPhoneNumber} onChange={(e) => setCaretakerPhoneNumber(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Create Profile & Login'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
