'use server';

/**
 * @fileOverview An AI agent for automatic medication recognition from an image.
 *
 * - recognizeMedication - A function that handles the medication recognition process.
 * - RecognizeMedicationInput - The input type for the recognizeMedication function.
 * - RecognizeMedicationOutput - The return type for the recognizeMedication function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecognizeMedicationInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a medicine, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RecognizeMedicationInput = z.infer<typeof RecognizeMedicationInputSchema>;

const RecognizeMedicationOutputSchema = z.object({
  medicineName: z.string().describe('The name of the identified medicine.'),
  description: z.string().describe('A description of the identified medicine.'),
});
export type RecognizeMedicationOutput = z.infer<typeof RecognizeMedicationOutputSchema>;

export async function recognizeMedication(input: RecognizeMedicationInput): Promise<RecognizeMedicationOutput> {
  return recognizeMedicationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recognizeMedicationPrompt',
  input: {schema: RecognizeMedicationInputSchema},
  output: {schema: RecognizeMedicationOutputSchema},
  prompt: `You are an expert pharmacist specializing in identifying medicines from images.

You will use the image to identify the medicine, and provide a description of it.

Identify the medicine in the following image:

{{media url=photoDataUri}}`,
});

const recognizeMedicationFlow = ai.defineFlow(
  {
    name: 'recognizeMedicationFlow',
    inputSchema: RecognizeMedicationInputSchema,
    outputSchema: RecognizeMedicationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
