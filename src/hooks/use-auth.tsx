'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, signOut as firebaseSignOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { useUser, useFirestore, useAuth as useFirebaseAuth } from '@/firebase';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  appLocked: boolean;
  setAppLocked: (locked: boolean) => void;
  unlockApp: (password: string) => Promise<void>;
  signIn: (email: string, pass: string) => Promise<any>;
  signUp: (email: string, pass: string, profileData: Omit<UserProfile, 'id'>) => Promise<any>;
  signOut: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user, isUserLoading } = useUser();
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [appLocked, setAppLocked] = useState(true);
  
  const loading = isUserLoading;

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const profileDoc = await getDoc(doc(firestore, 'users', user.uid));
        if (profileDoc.exists()) {
          setProfile({ id: profileDoc.id, ...profileDoc.data() } as UserProfile);
        } else {
          setProfile(null);
        }
        // Keep app locked on initial load if user is already signed in
        setAppLocked(true);
      } else {
        setProfile(null);
        setAppLocked(false); // No user, so no lock
      }
    };

    fetchProfile();
  }, [user, firestore]);

  const signIn = async (email: string, pass: string) => {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    setAppLocked(false);
    return result;
  };

  const signUp = async (email: string, pass: string, profileData: Omit<UserProfile, 'id'>) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const newUser = userCredential.user;
    
    const fullProfile: UserProfile = {
      id: newUser.uid,
      username: profileData.username,
      photoURL: profileData.photoURL || null,
      phoneNumber: profileData.phoneNumber,
      caretakerName: profileData.caretakerName,
      caretakerPhoneNumber: profileData.caretakerPhoneNumber,
    };

    await setDoc(doc(firestore, 'users', newUser.uid), fullProfile);
    
    setProfile(fullProfile);
    setAppLocked(false);
    
    return userCredential;
  };

  const signOut = async () => {
    setAppLocked(false);
    return firebaseSignOut(auth);
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error("User not authenticated");
    const userDocRef = doc(firestore, 'users', user.uid);
    await updateDoc(userDocRef, data);
    setProfile(prev => prev ? { ...prev, ...data } : null);
  };

  const unlockApp = async (password: string) => {
    if (!user || !user.email) throw new Error("User not authenticated or email missing.");
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
    setAppLocked(false);
  };

  const value = { user, profile, loading, signIn, signUp, signOut, updateUserProfile, appLocked, setAppLocked, unlockApp };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
