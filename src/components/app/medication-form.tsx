'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { Medication } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState, ChangeEvent, useEffect } from 'react';
import { Loader2, Sparkles, Camera } from 'lucide-react';
import { recognizeMedication } from '@/ai/flows/automatic-medication-recognition';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { updateDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import Image from 'next/image';
import { Checkbox } from '../ui/checkbox';
import { cn } from '@/lib/utils';

const medicationSchema = z.object({
  name: z.string().min(1, 'Medication name is required'),
  morningEnabled: z.boolean().default(false),
  morningTime: z.string().optional(),
  nightEnabled: z.boolean().default(false),
  nightTime: z.string().optional(),
  pillsPerDose: z.coerce.number().min(1, 'Must be at least 1 pill'),
  remainingPills: z.coerce.number().min(0, 'Cannot be negative'),
}).refine(data => data.morningEnabled || data.nightEnabled, {
    message: "At least one schedule (Morning or Night) must be enabled.",
    path: ["morningEnabled"],
}).refine(data => !data.morningEnabled || (data.morningTime && data.morningTime.match(/^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i)), {
    message: "Morning time must be in HH:MM AM/PM format (e.g., 08:30 AM).",
    path: ["morningTime"],
}).refine(data => !data.nightEnabled || (data.nightTime && data.nightTime.match(/^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i)), {
    message: "Night time must be in HH:MM AM/PM format (e.g., 09:00 PM).",
    path: ["nightTime"],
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
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageHint, setImageHint] = useState<string | null>(null);
  const firestore = useFirestore();


  const { control, handleSubmit, register, formState: { errors }, setValue, watch } = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      name: medication?.name || '',
      morningEnabled: medication?.morningEnabled || false,
      morningTime: medication?.morningTime || '08:00 AM',
      nightEnabled: medication?.nightEnabled || false,
      nightTime: medication?.nightTime || '09:00 PM',
      pillsPerDose: medication?.pillsPerDose || 1,
      remainingPills: medication?.remainingPills || 30,
    },
  });

  useEffect(() => {
    // This effect now correctly initializes the preview and hint.
    if (medication) {
      setImagePreview(medication.imageUrl);
      setImageHint(medication.imageHint);
    } else {
      // Set a default placeholder for new medications.
      const defaultImage = PlaceHolderImages[0];
      setImagePreview(defaultImage.imageUrl);
      setImageHint(defaultImage.imageHint);
    }
  }, [medication]);
  
  const watchMorningEnabled = watch('morningEnabled');
  const watchNightEnabled = watch('nightEnabled');
  
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // When a new file is selected, we set the file object for upload
      // and create a temporary URL for the preview.
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImageHint('custom image');
    }
  };

  const handleRecognizeMedication = async () => {
    if (!imageFile) {
        toast({ title: 'No Image', description: 'Please upload an image first.', variant: 'destructive' });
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
    if (!user || !imagePreview) return;
    setLoading(true);
    
    router.push('/home');
    const { id: toastId, update } = toast({ title: 'Saving Medication...', description: 'Your medication is being saved.' });

    const saveMedication = async () => {
      let finalImageUrl = imagePreview;
      let finalImageHint = imageHint;

      // This is the key logic: if an imageFile is staged, it MUST be uploaded.
      if (imageFile) {
        try {
          const storage = getStorage();
          const storageRef = ref(storage, `medication-images/${user.uid}/${Date.now()}_${imageFile.name}`);
          const snapshot = await uploadBytes(storageRef, imageFile);
          finalImageUrl = await getDownloadURL(snapshot.ref);
          finalImageHint = "custom image";
        } catch (error) {
          console.error("Image upload failed", error);
          update({ id: toastId, title: 'Error', description: 'Failed to upload image.', variant: 'destructive' });
          setLoading(false);
          router.back();
          return;
        }
      } else if (!medication) {
        const placeholder = PlaceHolderImages.find(p => p.imageUrl === imagePreview);
        finalImageHint = placeholder ? placeholder.imageHint : "generic pill";
      }

      const medData = {
        ...data,
        userId: user.uid,
        imageUrl: finalImageUrl,
        imageHint: finalImageHint,
        morningTime: data.morningEnabled ? data.morningTime : null,
        nightTime: data.nightEnabled ? data.nightTime : null,
      };

      if (medication) {
        // Update existing document
        updateDocumentNonBlocking(doc(firestore, 'users', user.uid, 'medications', medication.id), medData);
      } else {
        // Add new document
        addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'medications'), medData);
      }
      
      update({ id: toastId, title: 'Success', description: `Medication '${data.name}' saved.` });
    };

    saveMedication();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
       <div className="space-y-4">
        <div className="relative w-32 h-32 mx-auto">
        <label
            htmlFor="image-upload"
            className="cursor-pointer group"
        >
            <div className="w-32 h-32 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
            {imagePreview ? (
                <Image src={imagePreview} alt="Medication preview" layout="fill" objectFit="cover" />
            ) : (
                <Camera className="w-12 h-12 text-gray-400" />
            )}
            </div>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-10 h-10 text-white" />
            </div>
        </label>
        <Input
            id="image-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
        />
        </div>
      </div>

      <Button type="button" variant="outline" className="w-full" onClick={handleRecognizeMedication} disabled={isAiLoading}>
        {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-yellow-500" />}
        Recognize Medication (AI)
      </Button>

      <div className="space-y-2">
        <Label htmlFor="name">Medicine Name</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-4 rounded-lg border p-4">
        <h3 className="font-semibold text-lg">Schedules</h3>
        {errors.morningEnabled && <p className="text-sm text-destructive">{errors.morningEnabled.message}</p>}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Controller
              name="morningEnabled"
              control={control}
              render={({ field }) => (
                  <Checkbox id="morningEnabled" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label htmlFor="morningEnabled" className="text-base font-semibold">Morning</Label>
            <Input 
                id="morningTime" 
                type="text"
                placeholder="e.g. 08:30 AM"
                {...register('morningTime')} 
                className={cn(!watchMorningEnabled && "hidden")}
            />
          </div>
          {errors.morningTime && <p className="text-sm text-destructive pl-10">{errors.morningTime.message}</p>}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Controller
              name="nightEnabled"
              control={control}
              render={({ field }) => (
                  <Checkbox id="nightEnabled" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label htmlFor="nightEnabled" className="text-base font-semibold">Night</Label>
            <Input 
                id="nightTime" 
                type="text"
                placeholder="e.g. 09:00 PM"
                {...register('nightTime')} 
                className={cn(!watchNightEnabled && "hidden")}
            />
          </div>
          {errors.nightTime && <p className="text-sm text-destructive pl-10">{errors.nightTime.message}</p>}
        </div>
      </div>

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

      <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Save Medication'}
      </Button>
    </form>
  );
}
