'use client';

import AppLayout from '@/components/app/app-layout';
import { MedicationForm } from '@/components/app/medication-form';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import type { Medication } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function MedicationDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const firestore = useFirestore();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const medicationRef = useMemoFirebase(() => {
    if (!user || !id) return null;
    return doc(firestore, 'users', user.uid, 'medications', id);
  }, [user, id, firestore]);

  const { data: medication, isLoading } = useDoc<Medication>(medicationRef);
  
  if (isLoading) {
    return (
        <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <AppLayout>
      <div className="p-4">
        <div className="flex items-center mb-4">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/home">
                    <ArrowLeft />
                </Link>
            </Button>
            <h1 className="text-xl font-bold ml-2">Edit Medication</h1>
        </div>
        <Card>
            <CardContent className="pt-6">
                {medication ? <MedicationForm medication={medication} /> : <p>Medication not found.</p>}
            </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
