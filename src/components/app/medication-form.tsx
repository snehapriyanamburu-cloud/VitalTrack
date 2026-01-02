
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import { Medication } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { recognizeMedication } from '@/ai/flows/automatic-medication-recognition';
import SmartSchedule from './smart-schedule';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { updateDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel';
import { Card, CardContent } from '../ui/card';
import Image from 'next/image';

const medicationSchema = z.object({
  name: z.string().min(1, 'Medication name is required'),
  schedule: z.enum(['Morning', 'Afternoon', 'Night']),
  alarmTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  pillsPerDose: z.coerce.number().min(1, 'Must be at least 1 pill'),
  reminderType: z.enum(['Before food', 'After food', 'Anytime']),
  remainingPills: z.coerce.number().min(0, 'Cannot be negative'),
});

type MedicationFormData = z.infer<typeof medicationSchema>;

interface MedicationFormProps {
  medication?: Medication;
}

export function MedicationForm({ medication }: MedicationFormProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] useState<string | null>(medication?.imageUrl || null);
  const firestore = useFirestore();
  const [isCustom, setIsCustom] = useState(false);


  const { control, handleSubmit, register, formState: { errors }, setValue } = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      name: medication?.name || '',
      schedule: medication?.schedule || 'Morning',
      alarmTime: medication?.alarmTime || '08:00',
      pillsPerDose: medication?.pillsPerDose || 1,
      reminderType: medication?.reminderType || 'Anytime',
      remainingPills: medication?.remainingPills || 30,
    },
  });
  
  const handleImageChange = (file: File | null, previewUrl?: string) => {
    setImageFile(file);
    if (file) {
      // For custom file uploads
      const newPreview = URL.createObjectURL(file);
      setImagePreview(newPreview);
       setIsCustom(true);
    } else if (previewUrl) {
      // For placeholder selections
      setImagePreview(previewUrl);
       setIsCustom(false);
    }
  };

  const handleRecognizeMedication = async () => {
    if (!imageFile) {
        toast({ title: 'No Image', description: 'Please select an image first.', variant: 'destructive' });
        return;
    }
    setIsAiLoading(true);
    try {
        const reader = new FileReader();
        reader.readAsDataURL(imageFile);
        reader.onload = async () => {
            const dataUri = reader.result as string;
            const result = await recognizeMedication({ photoDataUri: dataUri });
            setValue('name', result.medicineName);
            toast({ title: 'Medication Recognized', description: `Identified as ${result.medicineName}` });
        };
    } catch (error) {
        console.error('AI recognition failed:', error);
        toast({ title: 'AI Error', description: 'Could not recognize medication.', variant: 'destructive' });
    } finally {
        setIsAiLoading(false);
    }
  }

  const onSubmit = (data: MedicationFormData) => {
    if (!user) return;
    setLoading(true);
    
    // Immediately navigate and show loading toast
    router.push('/home');
    const { id: toastId, update } = toast({ title: 'Saving Medication...', description: 'Your medication is being saved.' });

    const saveMedication = async () => {
      let imageUrl: string | undefined = imagePreview; // Start with the current preview
      let imageHint: string | undefined = medication?.imageHint;

      if (imageFile) {
        try {
          const storage = getStorage();
          const storageRef = ref(storage, `medication-images/${user.uid}/${Date.now()}_${imageFile.name}`);
          const snapshot = await uploadBytes(storageRef, imageFile);
          imageUrl = await getDownloadURL(snapshot.ref);
          imageHint = "custom image";
        } catch (error) {
          console.error("Image upload failed", error);
          update({ id: toastId, title: 'Error', description: 'Failed to upload image.', variant: 'destructive' });
          setLoading(false); // allow re-submission
          router.back(); // stay on page on error
          return;
        }
      } else if (imagePreview) {
        // A placeholder image was selected, or it's an existing medication
        imageUrl = imagePreview;
        const selectedPlaceholder = PlaceHolderImages.find(p => p.imageUrl === imagePreview);
        imageHint = selectedPlaceholder ? selectedPlaceholder.imageHint : (medication?.imageHint || "custom image");
      } else {
        // No image selected for a new medication, assign a random one
        const randomImage = PlaceHolderImages[Math.floor(Math.random() * PlaceHolderImages.length)];
        imageUrl = randomImage.imageUrl;
        imageHint = randomImage.imageHint;
      }

      const medData = {
        ...data,
        userId: user.uid,
        imageUrl: imageUrl,
        imageHint: imageHint,
      };

      if (medication) {
        updateDocumentNonBlocking(doc(firestore, 'users', user.uid, 'medications', medication.id), medData);
      } else {
        addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'medications'), medData);
      }
      
      update({ id: toastId, title: 'Success', description: `Medication '${data.name}' saved.` });
    };

    saveMedication();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label>Medication Image</Label>
        <p className="text-center text-sm text-muted-foreground">Select a placeholder image</p>

        <Carousel
            opts={{
                align: "start",
                loop: true,
            }}
            className="w-full max-w-xs mx-auto"
        >
            <CarouselContent>
                {PlaceHolderImages.map((image) => (
                    <CarouselItem key={image.id} className="basis-1/3">
                        <div className="p-1">
                            <Card 
                                className={`cursor-pointer ${!isCustom && imagePreview === image.imageUrl ? 'border-primary ring-2 ring-primary' : ''}`}
                                onClick={() => handleImageChange(null, image.imageUrl)}
                            >
                                <CardContent className="flex aspect-square items-center justify-center p-1">
                                    <Image 
                                        src={image.imageUrl} 
                                        alt={image.description}
                                        width={100}
                                        height={100}
                                        className="rounded-md object-cover"
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
        </Carousel>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Medicine Name</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="schedule">Schedule</Label>
          <Controller
            name="schedule"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning">Morning</SelectItem>
                  <SelectItem value="Afternoon">Afternoon</SelectItem>
                  <SelectItem value="Night">Night</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="alarmTime">Alarm Time</Label>
          <Input id="alarmTime" type="time" {...register('alarmTime')} />
          {errors.alarmTime && <p className="text-sm text-destructive">{errors.alarmTime.message}</p>}
        </div>
      </div>
      
      {medication && <SmartSchedule medication={medication} onSuggestionApply={(time) => setValue('alarmTime', time)} />}


      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="pillsPerDose">Pills per Dose</Label>
          <Input id="pillsPerDose" type="number" {...register('pillsPerDose')} />
          {errors.pillsPerDose && <p className="text-sm text-destructive">{errors.pillsPerDose.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="remainingPills">Remaining Pills</Label>
          <Input id="remainingPills" type="number" {...register('remainingPills')} />
          {errors.remainingPills && <p className="text-sm text-destructive">{errors.remainingPills.message}</p>}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="reminderType">Reminder Type</Label>
        <Controller
            name="reminderType"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Before food">Before food</SelectItem>
                  <SelectItem value="After food">After food</SelectItem>
                  <SelectItem value="Anytime">Anytime</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
      </div>

      <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Save Medication'}
      </Button>
    </form>
  );
}
