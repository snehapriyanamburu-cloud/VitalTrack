import AppLayout from '@/components/app/app-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export default function AlertsPage() {
  return (
    <AppLayout>
      <div className="p-4">
        <Card className="border-0 shadow-none">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Alerts</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-center text-gray-500 mt-8 py-8 border-2 border-dashed rounded-lg">
              <Bell className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 font-semibold">No new alerts.</p>
              <p className="text-sm">Important notifications will appear here.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
