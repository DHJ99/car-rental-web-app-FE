import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  DocumentData,
  QueryConstraint,
  WriteBatch,
  writeBatch
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  User as FirebaseUser
} from 'firebase/auth';
import { db, auth } from './firebase';
import { 
  FirestoreUser, 
  FirestoreCar, 
  FirestoreBooking, 
  COLLECTIONS,
  FirebaseError,
  FirestoreReview 
} from './firebase-types';

// Auth utilities
export const authUtils = {
  // Create user with email and password
  async createUser(email: string, password: string, displayName?: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      if (displayName) {
        await updateProfile(user, { displayName });
      }
      
      // Send email verification
      await sendEmailVerification(user);
      
      return user;
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  // Sign in with email and password
  async signIn(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  // Sign out
  async signOut() {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  // Send password reset email
  async resetPassword(email: string) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  // Update user profile
  async updateUserProfile(updates: { displayName?: string; photoURL?: string }) {
    try {
      if (!auth.currentUser) throw new FirebaseError('No user logged in', 'auth/no-user');
      await updateProfile(auth.currentUser, updates);
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  }
};

// Firestore utilities
export const firestoreUtils = {
  // Generic document operations
  async createDocument<T extends DocumentData>(
    collectionName: string, 
    docId: string, 
    data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await setDoc(docRef, {
        ...data,
        id: docId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  async getDocument<T extends DocumentData>(collectionName: string, docId: string): Promise<T | null> {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return ({ id: docSnap.id, ...docSnap.data() } as unknown) as T;
      }
      return null;
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  async updateDocument<T extends DocumentData>(
    collectionName: string, 
    docId: string, 
    data: Partial<T>
  ): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  async deleteDocument(collectionName: string, docId: string): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  async queryDocuments<T extends DocumentData>(
    collectionName: string, 
    constraints: QueryConstraint[]
  ): Promise<T[]> {
    try {
      const q = query(collection(db, collectionName), ...constraints);
      const querySnapshot = await getDocs(q);
      
      return (querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as unknown) as T[];
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  },

  // Batch operations
  createBatch(): WriteBatch {
    return writeBatch(db);
  },

  async commitBatch(batch: WriteBatch): Promise<void> {
    try {
      await batch.commit();
    } catch (error: any) {
      throw new FirebaseError(error.message, error.code);
    }
  }
};

// User-specific operations
export const userUtils = {
  async createUserProfile(user: FirebaseUser, additionalData?: Partial<FirestoreUser>): Promise<void> {
    const userData: Omit<FirestoreUser, 'id' | 'createdAt' | 'updatedAt'> = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || '',
      photoURL: user.photoURL || '',
      phoneNumber: user.phoneNumber || '',
      emailVerified: user.emailVerified,
      ...additionalData
    };

    await firestoreUtils.createDocument(COLLECTIONS.USERS, user.uid, userData);
  },

  async getUserProfile(uid: string): Promise<FirestoreUser | null> {
    return await firestoreUtils.getDocument<FirestoreUser>(COLLECTIONS.USERS, uid);
  },

  async updateUserProfile(uid: string, data: Partial<FirestoreUser>): Promise<void> {
    await firestoreUtils.updateDocument(COLLECTIONS.USERS, uid, data);
  }
};

// Car-specific operations
export const carUtils = {
  async getCars(filters?: {
    category?: string;
    available?: boolean;
    limit?: number;
  }): Promise<FirestoreCar[]> {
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

    return await firestoreUtils.queryDocuments<FirestoreCar>(COLLECTIONS.CARS, constraints);
  },

  async getCar(carId: string): Promise<FirestoreCar | null> {
    return await firestoreUtils.getDocument<FirestoreCar>(COLLECTIONS.CARS, carId);
  }
};

// Booking-specific operations
export const bookingUtils = {
  async createBooking(bookingData: Omit<FirestoreBooking, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const bookingId = `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await firestoreUtils.createDocument(COLLECTIONS.BOOKINGS, bookingId, bookingData);
  },

  async getUserBookings(userId: string): Promise<FirestoreBooking[]> {
    const constraints = [
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    ];
    
    return await firestoreUtils.queryDocuments<FirestoreBooking>(COLLECTIONS.BOOKINGS, constraints);
  },

  async updateBookingStatus(bookingId: string, status: FirestoreBooking['status']): Promise<void> {
    await firestoreUtils.updateDocument(COLLECTIONS.BOOKINGS, bookingId, { status });
  }
};

// Helper function to convert Firestore timestamps to JavaScript dates
export const convertTimestamp = (timestamp: any): Date => {
  if (timestamp && timestamp.toDate) {
    return timestamp.toDate();
  }
  return new Date(timestamp);
};

// Reviews utilities
export const reviewUtils = {
  async addReview(review: Omit<FirestoreReview, 'id' | 'createdAt'>): Promise<void> {
    const id = `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await firestoreUtils.createDocument<FirestoreReview>('reviews', id, {
      ...review,
      id,
      createdAt: new Date().toISOString(),
    } as any);
  },
  async flagReview(reviewId: string, flagged: boolean = true): Promise<void> {
    await firestoreUtils.updateDocument<FirestoreReview>('reviews', reviewId, { flagged } as any);
  },
  async getReviewsForCar(carId: string): Promise<FirestoreReview[]> {
    const constraints = [where('carId', '==', carId), orderBy('createdAt', 'desc')];
    return await firestoreUtils.queryDocuments<FirestoreReview>('reviews', constraints);
  },
};
