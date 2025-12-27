// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDiG1vQzGyWyPGsSfymqq4qP3J_8JU6D3w",
  authDomain: "studio-4139810447-9d6b0.firebaseapp.com",
  projectId: "studio-4139810447-9d6b0",
  storageBucket: "studio-4139810447-9d6b0.appspot.com",
  messagingSenderId: "978931882450",
  appId: "1:978931882450:web:545b3455b3d5695d67100b",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
