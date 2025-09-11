'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { 
  User as FirebaseUser, 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile
} from 'firebase/auth';
import { auth } from './firebase';
import { authUtils, userUtils } from './firebase-utils';
import { FirestoreUser } from './firebase-types';
import { loginSuccess, logout as reduxLogout, setLoading as setAuthLoading } from '@/store/slices/authSlice';

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: FirestoreUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: { displayName?: string; photoURL?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<FirestoreUser | null>(null);
  const [loading, setLocalLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      dispatch(setAuthLoading(true));
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Load user profile from Firestore
        try {
          const profile = await userUtils.getUserProfile(firebaseUser.uid);
          setUserProfile(profile);
          // Sync to Redux
          dispatch(loginSuccess({
            id: firebaseUser.uid,
            email: firebaseUser.email || (profile?.email ?? ''),
            name: firebaseUser.displayName || profile?.displayName || 'User',
            avatar: firebaseUser.photoURL || undefined,
            phone: firebaseUser.phoneNumber || undefined,
            verified: !!firebaseUser.emailVerified,
          }));
        } catch (error) {
          console.error('Error loading user profile:', error);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
        dispatch(reduxLogout());
      }
      
      setLocalLoading(false);
      dispatch(setAuthLoading(false));
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await authUtils.signIn(email, password);
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    try {
      const firebaseUser = await authUtils.createUser(email, password, displayName);
      
      // Create user profile in Firestore
      await userUtils.createUserProfile(firebaseUser, {
        displayName,
        emailVerified: false
      });
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authUtils.signOut();
    } catch (error) {
      throw error;
    }
  };

  const updateUserProfile = async (updates: { displayName?: string; photoURL?: string }) => {
    try {
      await authUtils.updateUserProfile(updates);
      
      // Update Firestore profile if user is logged in
      if (user) {
        await userUtils.updateUserProfile(user.uid, updates);
        // Refresh user profile
        const updatedProfile = await userUtils.getUserProfile(user.uid);
        setUserProfile(updatedProfile);
      }
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
