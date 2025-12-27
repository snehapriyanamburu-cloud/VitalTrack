'use server';

/**
 * @fileOverview This file implements the Smart Schedule Suggestions flow.
 *
 * It suggests the best alarm times based on patient's data to optimize adherence to the medication schedule.
 * The flow takes patient data as input and returns suggested alarm times.
 *
 * @interface SmartScheduleSuggestionsInput - The input type for the smartScheduleSuggestions function.
 * @interface SmartScheduleSuggestionsOutput - The output type for the smartScheduleSuggestions function.
 * @function smartScheduleSuggestions - A function that takes SmartScheduleSuggestionsInput and returns SmartScheduleSuggestionsOutput.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartScheduleSuggestionsInputSchema = z.object({
  patientName: z.string().describe('The name of the patient.'),
  medicationName: z.string().describe('The name of the medication.'),
  schedule: z.enum(['Morning', 'Afternoon', 'Night']).describe('The schedule for the medication.'),
  reminderType: z.enum(['Before food', 'After food', 'Anytime']).describe('The reminder type for the medication.'),
  currentAlarmTime: z.string().describe('The current alarm time in HH:MM AM/PM format.'),
  pastAdherenceData: z.string().describe('Past adherence data of the patient to the medication schedule.'),
});

export type SmartScheduleSuggestionsInput = z.infer<typeof SmartScheduleSuggestionsInputSchema>;

const SmartScheduleSuggestionsOutputSchema = z.object({
  suggestedAlarmTime: z.string().describe('The suggested alarm time in HH:MM AM/PM format.'),
  reasoning: z.string().describe('The reasoning behind the suggested alarm time.'),
});

export type SmartScheduleSuggestionsOutput = z.infer<typeof SmartScheduleSuggestionsOutputSchema>;

export async function smartScheduleSuggestions(
  input: SmartScheduleSuggestionsInput
): Promise<SmartScheduleSuggestionsOutput> {
  return smartScheduleSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartScheduleSuggestionsPrompt',
  input: {schema: SmartScheduleSuggestionsInputSchema},
  output: {schema: SmartScheduleSuggestionsOutputSchema},
  prompt: `You are an AI assistant that suggests optimal medication alarm times for patients, considering their lifestyle and adherence history.

  Patient Name: {{{patientName}}}
  Medication Name: {{{medicationName}}}
  Schedule: {{{schedule}}}
  Reminder Type: {{{reminderType}}}
  Current Alarm Time: {{{currentAlarmTime}}}
  Past Adherence Data: {{{pastAdherenceData}}}

  Based on this information, suggest a new alarm time that would optimize the patient's adherence to their medication schedule. Explain your reasoning.

  Ensure the suggestedAlarmTime is in HH:MM AM/PM format.
  `, 
});

const smartScheduleSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartScheduleSuggestionsFlow',
    inputSchema: SmartScheduleSuggestionsInputSchema,
    outputSchema: SmartScheduleSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
