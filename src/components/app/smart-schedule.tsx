'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Sparkles, Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { smartScheduleSuggestions, SmartScheduleSuggestionsOutput } from '@/ai/flows/smart-schedule-suggestions';
import type { Medication } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

interface SmartScheduleProps {
  medication: Medication;
  onSuggestionApply: (time: string) => void;
}

export default function SmartSchedule({ medication, onSuggestionApply }: SmartScheduleProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<SmartScheduleSuggestionsOutput | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { profile } = useAuth();
  const { toast } = useToast();

  const handleGetSuggestion = async () => {
    if (!profile) return;
    setIsLoading(true);
    try {
      const result = await smartScheduleSuggestions({
        patientName: profile.username,
        medicationName: medication.name,
        schedule: medication.schedule,
        reminderType: medication.reminderType,
        currentAlarmTime: medication.alarmTime,
        pastAdherenceData: "Patient often misses morning alarms on weekends, but is consistent on weekdays. Afternoon adherence is 95%.",
      });
      setSuggestion(result);
      setIsDialogOpen(true);
    } catch (error) {
      console.error('Smart schedule suggestion failed:', error);
      toast({
        title: 'AI Error',
        description: 'Could not get a smart suggestion.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplySuggestion = () => {
    if (suggestion) {
        // Convert hh:mm a -> HH:mm
        const [time, modifier] = suggestion.suggestedAlarmTime.split(' ');
        let [hours, minutes] = time.split(':');
        if (hours === '12') {
            hours = '00';
        }
        if (modifier.toUpperCase() === 'PM') {
            hours = (parseInt(hours, 10) + 12).toString();
        }
        const newTime = `${hours.padStart(2, '0')}:${minutes}`;
        onSuggestionApply(newTime);
        toast({ title: 'Time Updated', description: `Alarm time set to ${suggestion.suggestedAlarmTime}.` });
    }
    setIsDialogOpen(false);
  }

  return (
    <>
      <Button type="button" variant="outline" className="w-full my-4" onClick={handleGetSuggestion} disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4 text-yellow-500" />}
        Get Smart Schedule (AI)
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Lightbulb className="text-yellow-500" />
                AI-Powered Suggestion
            </DialogTitle>
            <DialogDescription>
              Based on adherence patterns, we suggest a new time for your alarm.
            </DialogDescription>
          </DialogHeader>
          {suggestion && (
            <div className="my-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Suggested Time</p>
              <p className="text-3xl font-bold">{suggestion.suggestedAlarmTime}</p>
              <p className="text-sm text-muted-foreground mt-4">Reasoning</p>
              <p>{suggestion.reasoning}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleApplySuggestion}>Apply Suggestion</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
