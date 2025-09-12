# Firebase Setup Guide for RentLux Car Rental App

This guide will walk you through setting up Firebase Authentication and Firestore for your Next.js car rental application.

## Prerequisites

- Node.js and npm installed
- A Google account
- Basic understanding of React and Next.js

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `rentlux-car-rental` (or your preferred name)
4. Enable Google Analytics (optional but recommended)
5. Choose or create a Google Analytics account
6. Click "Create project"

## Step 2: Enable Firebase Services

### Enable Authentication
1. In the Firebase Console, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable the following providers:
   - **Email/Password**: Click "Email/Password" and toggle "Enable"
   - **Google**: Click "Google" and toggle "Enable" (optional but recommended)

### Enable Firestore Database
1. Go to "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (we'll secure it later)
4. Select a location closest to your users
5. Click "Done"

### Enable Storage (Optional)
1. Go to "Storage" in the left sidebar
2. Click "Get started"
3. Choose "Start in test mode"
4. Select the same location as Firestore
5. Click "Done"

## Step 3: Get Firebase Configuration

1. Go to Project Settings (gear icon in the left sidebar)
2. Scroll down to "Your apps" section
3. Click the "Web" icon (`</>`)
4. Register your app with nickname: `rentlux-web`
5. Copy the Firebase configuration object

## Step 4: Set Up Environment Variables

1. Create a `.env.local` file in your project root
2. Copy the content from `firebase-env-template.txt` to `.env.local`
3. Replace the placeholder values with your actual Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-actual-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

## Step 5: Update Your App Layout

Update your `app/layout.tsx` to include the Firebase Auth Provider:

```tsx
'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { AuthProvider } from '@/lib/firebase-auth-context';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Provider store={store}>
          <AuthProvider>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
              },
            }}
          />
        </Provider>
      </body>
    </html>
  );
}
```

## Step 6: Example Usage

### Using Firebase Auth in Components

```tsx
'use client';

import { useAuth } from '@/lib/firebase-auth-context';
import { useState } from 'react';

export default function LoginForm() {
  const { signIn, signUp, user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signIn(email, password);
      console.log('User signed in successfully');
    } catch (error) {
      console.error('Sign in error:', error);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signUp(email, password);
      console.log('User created successfully');
    } catch (error) {
      console.error('Sign up error:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {user ? (
        <div>
          <h2>Welcome, {user.displayName || user.email}!</h2>
          <button onClick={() => signOut()}>Sign Out</button>
        </div>
      ) : (
        <div>
          <form onSubmit={handleSignIn}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <button type="submit">Sign In</button>
          </form>
          <button onClick={handleSignUp}>Sign Up</button>
        </div>
      )}
    </div>
  );
}
```

### Using Firestore Data

```tsx
'use client';

import { useCars, useUserBookings } from '@/lib/use-firestore';

export default function CarsPage() {
  const { data: cars, loading, error } = useCars({
    category: 'luxury',
    available: true,
    limit: 10
  });

  if (loading) return <div>Loading cars...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>Available Luxury Cars</h1>
      {cars.map(car => (
        <div key={car.id}>
          <h3>{car.make} {car.model}</h3>
          <p>Price: ${car.pricePerDay}/day</p>
        </div>
      ))}
    </div>
  );
}
```

## Step 7: Firestore Security Rules

Create security rules for your Firestore database. Go to Firestore Database > Rules and update with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Cars are readable by all authenticated users
    match /cars/{carId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.token.admin == true; // Only admins can modify cars
    }
    
    // Bookings are readable/writable by the user who created them
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Step 8: Testing Your Setup

1. Start your development server: `npm run dev`
2. Navigate to your app and try to sign up/sign in
3. Check the Firebase Console to see if users are being created
4. Test creating and reading data from Firestore

## Troubleshooting

### Common Issues

1. **"Firebase: Error (auth/invalid-api-key)"**
   - Check that your environment variables are correctly set
   - Ensure the API key is correct in your Firebase Console

2. **"Firebase: Error (auth/domain-not-authorized)"**
   - Add your domain to the authorized domains in Firebase Console > Authentication > Settings

3. **"Firebase: Error (firestore/permission-denied)"**
   - Check your Firestore security rules
   - Ensure the user is authenticated

4. **Environment variables not loading**
   - Make sure your `.env.local` file is in the project root
   - Restart your development server after adding environment variables

### Getting Help

- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)

## Next Steps

1. Implement user registration and login forms
2. Create car management functionality
3. Add booking system with Firestore
4. Implement real-time updates for car availability
5. Add image upload functionality using Firebase Storage
6. Set up proper error handling and loading states
7. Implement proper security rules for production

Your Firebase setup is now complete! You can start building your car rental application with full authentication and database functionality.
