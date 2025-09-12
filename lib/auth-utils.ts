import { sendEmailVerification, User } from 'firebase/auth';
import { config } from './config';

export const sendVerificationEmail = async (user: User): Promise<void> => {
  if (!user) {
    throw new Error('No user provided for email verification');
  }

  const actionCodeSettings = {
    url: config.auth.verificationUrl,
    handleCodeInApp: false,
  };

  try {
    await sendEmailVerification(user, actionCodeSettings);
    console.log(`Verification email sent to: ${user.email}`);
  } catch (error) {
    console.error('Email verification failed:', error);
    throw new Error('Failed to send verification email');
  }
};