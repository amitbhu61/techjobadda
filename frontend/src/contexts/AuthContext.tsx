import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (err: any) {
      const errorMsg = err.message || 'Sign in failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    setError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(result.user, { displayName });
      }
      return { success: true };
    } catch (err: any) {
      const errorMsg = err.message || 'Sign up failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return { success: true };
    } catch (err: any) {
      const errorMsg = err.message || 'Google sign in failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const signOut = async () => {
    setError(null);
    // Immediately dispatch logout event BEFORE anything else
    try {
      window.dispatchEvent(new Event('userLoggedOut'));
    } catch (e) {}

    // Clear user from React state immediately
    setUser(null);
    
    try {
      // Sign out from Firebase
      await firebaseSignOut(auth);
      
      // Remove common auth-related keys from storage
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (e) {}

      // Defensive: remove any localStorage keys that look like auth/session data
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          if (/firebase|auth|token|session|user/i.test(key)) keysToRemove.push(key);
        }
        keysToRemove.forEach(k => localStorage.removeItem(k));
      } catch (e) {
        // ignore errors
      }

      // Also clear sessionStorage keys that look related
      try {
        const sessKeys: string[] = [];
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (!key) continue;
          if (/firebase|auth|token|session|user/i.test(key)) sessKeys.push(key);
        }
        sessKeys.forEach(k => sessionStorage.removeItem(k));
      } catch (e) {}
    } catch (err: any) {
      const errorMsg = err.message || 'Sign out failed';
      setError(errorMsg);
    }

    // Force a full page reload to clear all in-memory state
    // This ensures auth.currentUser, user context, and all cached auth data are reset
    setTimeout(() => {
      try {
        // eslint-disable-next-line no-restricted-globals
        window.location.href = '/login';
      } catch (e) {
        // ignore reload errors
      }
    }, 50);
  };

  const resetPassword = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (err: any) {
      const errorMsg = err.message || 'Password reset failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
