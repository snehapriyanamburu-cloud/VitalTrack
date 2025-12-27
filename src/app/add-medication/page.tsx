'use client';

import AppLayout from '@/components/app/app-layout';
import { MedicationForm } from '@/components/app/medication-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AddMedicationPage() {
  return (
    <AppLayout>
      <div className="p-4">
        <Card className="border-0 shadow-none">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Add New Medication</CardTitle>
            </CardHeader>
            <CardContent>
                <MedicationForm />
            </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
