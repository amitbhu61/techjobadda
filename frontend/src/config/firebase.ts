// Firebase client initialization for the frontend (Vite + React)
// Reads configuration from Vite env variables (VITE_*). Create a .env.local in frontend/ with your keys.
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Expect these to be defined in Vite environment (e.g., frontend/.env.local)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
} as const;

function validateFirebaseConfig(cfg: typeof firebaseConfig) {
  const missing: string[] = [];
  for (const [k, v] of Object.entries(cfg)) {
    if (v === undefined || v === null || String(v).trim() === '') {
      missing.push(k);
    }
  }
  if (missing.length) {
    // Provide actionable guidance in dev
    const hint = `Missing Firebase env: ${missing.join(', ')}.\n` +
      `Create frontend/.env.local with VITE_FIREBASE_* values and restart Vite.\n` +
      `Example keys are in frontend/.env.example.`;
    console.error(hint);
    throw new Error('Firebase config invalid: ' + missing.join(', '));
  }
}

validateFirebaseConfig(firebaseConfig);
  
// Initialize app once in the browser
const app: FirebaseApp = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export default app;
