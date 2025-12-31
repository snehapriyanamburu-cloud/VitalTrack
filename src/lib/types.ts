'use client';

import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  id: string;
  username: string;
  photoURL?: string;
  phoneNumber: string;
  caretakerName: string;
  caretakerPhoneNumber: string;
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  imageHint: string;
  schedule: 'Morning' | 'Afternoon' | 'Night';
  alarmTime: string; // "HH:MM"
  pillsPerDose: number;
  reminderType: 'Before food' | 'After food' | 'Anytime';
  remainingPills: number;
}

export interface MissedDose {
  id: string;
  medicationId: string;
  userId: string; // Denormalized for security rules/queries
  missedDateTime: Timestamp;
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
