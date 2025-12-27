'use client';

import AppLayout from '@/components/app/app-layout';
import { MedicationForm } from '@/components/app/medication-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Medication } from '@/lib/types';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function MedicationDetailPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const [medication, setMedication] = useState<Medication | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !params.id) return;

    const fetchMedication = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'medications', params.id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().userId === user.uid) {
          setMedication({ id: docSnap.id, ...docSnap.data() } as Medication);
        } else {
          toast({ title: 'Error', description: 'Medication not found or access denied.', variant: 'destructive'});
          console.error("No such document or access denied!");
        }
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch medication details.', variant: 'destructive'});
        console.error("Error fetching document: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMedication();
  }, [user, params.id, toast]);
  
  if (authLoading || loading) {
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
