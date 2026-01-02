'use client';

import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  id: string;
  username: string;
  photoURL?: string | null; // Allow null
  phoneNumber: string;
  caretakerName: string;
  caretakerPhoneNumber: string;
}

export type MedicationSchedule = 'Morning' | 'Night';

export interface Medication {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  imageHint: string;
  morningEnabled: boolean;
  morningTime: string | null; // "HH:MM AM/PM"
  nightEnabled: boolean;
  nightTime: string | null; // "HH:MM AM/PM"
  pillsPerDose: number;
  remainingPills: number;
}

export interface MissedDose {
  id: string;
  medicationId: string;
  userId: string; // Denormalized for security rules/queries
  missedDateTime: Timestamp;
  schedule: MedicationSchedule;
}

export interface Alert {
  id: string;
  userId: string;
  medicationId?: string;
  type: 'low_stock' | 'missed_dose' | 'info';
  message: string;
  createdAt: Timestamp;
  isRead: boolean;
}

export interface Dose {
    id: string;
    userId: string;
    medicationId: string;
    medicationName: string;
    medicationImageUrl: string;
    medicationImageHint: string;
    scheduledAt: Timestamp;
    status: 'Taken' | 'Missed' | 'Scheduled';
    takenAt?: Timestamp;
}
