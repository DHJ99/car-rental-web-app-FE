import { User as FirebaseUser } from 'firebase/auth';
import { DocumentData, DocumentSnapshot, QuerySnapshot } from 'firebase/firestore';

// Extended User interface that includes Firebase user data
export interface FirebaseUserData extends FirebaseUser {
  // Match Firebase User types (null, not undefined)
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  emailVerified: boolean;
}

// Firestore document types
export interface FirestoreUser extends DocumentData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  // Additional user profile fields
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  driverLicense?: {
    number: string;
    expiryDate: string;
    verified: boolean;
  };
}

export interface FirestoreCar extends DocumentData {
  id: string;
  make: string;
  model: string;
  year: number;
  category: 'economy' | 'compact' | 'sedan' | 'suv' | 'luxury';
  pricePerDay: number;
  imageUrls: string[];
  features: string[];
  specifications: {
    engine: string;
    transmission: string;
    fuelType: string;
    seating: number;
    mileage: string;
  };
  rating: number;
  reviewCount: number;
  available: boolean;
  location: string;
  createdAt: string;
  updatedAt: string;
}

export interface FirestoreReview extends DocumentData {
  id: string;
  carId: string;
  userId: string;
  bookingId?: string;
  rating: number; // overall 1-5
  breakdown?: {
    cleanliness?: number;
    performance?: number;
    value?: number;
  };
  title?: string;
  comment: string;
  flagged?: boolean;
  createdAt: string;
}

export interface FirestoreBooking extends DocumentData {
  id: string;
  userId: string;
  carId: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'active' | 'cancelled' | 'completed';
  addOns: string[];
  createdAt: string;
  updatedAt: string;
  // Additional booking fields
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentMethod?: string;
  notes?: string;
}

// Helper types for Firestore operations
export type FirestoreDocumentSnapshot<T> = DocumentSnapshot<T>;
export type FirestoreQuerySnapshot<T> = QuerySnapshot<T>;

// Auth error types
export interface AuthError {
  code: string;
  message: string;
}

// Custom error types for Firebase operations
export class FirebaseError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'FirebaseError';
    this.code = code;
  }
}

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  CARS: 'cars',
  BOOKINGS: 'bookings',
  REVIEWS: 'reviews',
} as const;

// Auth providers
export const AUTH_PROVIDERS = {
  EMAIL: 'email',
  GOOGLE: 'google',
  PHONE: 'phone',
} as const;
