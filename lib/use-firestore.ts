'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  QueryConstraint,
  DocumentData 
} from 'firebase/firestore';
import { db } from './firebase';
import { FirestoreCar, FirestoreBooking, FirestoreUser } from './firebase-types';

// Generic hook for real-time Firestore queries
export function useFirestoreQuery<T extends DocumentData>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  dependencies: any[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = query(collection(db, collectionName), ...constraints);
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = (snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as unknown) as T[];
        setData(docs);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, dependencies);

  return { data, loading, error };
}

// Hook for cars
export function useCars(filters?: {
  category?: string;
  available?: boolean;
  limit?: number;
}) {
  const constraints: QueryConstraint[] = [];
  
  if (filters?.category) {
    constraints.push(where('category', '==', filters.category));
  }
  
  if (filters?.available !== undefined) {
    constraints.push(where('available', '==', filters.available));
  }
  
  constraints.push(orderBy('createdAt', 'desc'));
  
  if (filters?.limit) {
    constraints.push(limit(filters.limit));
  }

  return useFirestoreQuery<FirestoreCar>('cars', constraints, [
    filters?.category,
    filters?.available,
    filters?.limit
  ]);
}

// Hook for user bookings
export function useUserBookings(userId: string | null) {
  const constraints: QueryConstraint[] = [];
  
  if (userId) {
    constraints.push(where('userId', '==', userId));
    constraints.push(orderBy('createdAt', 'desc'));
  }

  return useFirestoreQuery<FirestoreBooking>('bookings', constraints, [userId]);
}

// Hook for a single car
export function useCar(carId: string | null) {
  const [car, setCar] = useState<FirestoreCar | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!carId) {
      setCar(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const q = query(collection(db, 'cars'), where('__name__', '==', carId));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setCar({
            id: doc.id,
            ...doc.data()
          } as FirestoreCar);
        } else {
          setCar(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [carId]);

  return { car, loading, error };
}

// Hook for user profile
export function useUserProfile(userId: string | null) {
  const [profile, setProfile] = useState<FirestoreUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const q = query(collection(db, 'users'), where('__name__', '==', userId));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setProfile(({ id: doc.id, ...doc.data() } as unknown) as FirestoreUser);
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  return { profile, loading, error };
}

// Hook for real-time availability updates
export function useCarAvailability(carId: string | null) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!carId) {
      setAvailable(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    const q = query(collection(db, 'cars'), where('__name__', '==', carId));
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setAvailable(doc.data().available);
        } else {
          setAvailable(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error listening to car availability:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [carId]);

  return { available, loading };
}
