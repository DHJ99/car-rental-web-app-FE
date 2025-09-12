export const config = {
    app: {
      url: process.env.NEXT_PUBLIC_APP_URL || 'https://rentlux.netlify.app',
      name: 'RentLux',
      supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@rentlux.com',
    },
    auth: {
      verificationUrl: process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_URL || 'https://rentlux.netlify.app/auth/verify',
      loginRedirectUrl: process.env.NEXT_PUBLIC_LOGIN_REDIRECT_URL || '/dashboard',
    },
    firebase: {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
      measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID!,
    },
  } as const;
  
  // Type safety
  export type Config = typeof config;