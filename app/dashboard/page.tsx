'use client';

import { Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Car, 
  DollarSign, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { RootState } from '@/store/store';
import { auth, db } from '@/lib/firebase';
import { sendEmailVerification } from 'firebase/auth';
import toast from 'react-hot-toast';
import { loginSuccess } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/firebase-auth-context';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { FirestoreBooking } from '@/lib/firebase-types';

const stats = [
  {
    title: 'Active Bookings',
    value: '3',
    change: '+2 from last month',
    icon: Calendar,
    color: 'bg-blue-500',
    trend: 'up'
  },
  {
    title: 'Total Spent',
    value: '$1,847',
    change: '+12% from last month',
    icon: DollarSign,
    color: 'bg-green-500',
    trend: 'up'
  },
  {
    title: 'Cars Rented',
    value: '12',
    change: '+3 this year',
    icon: Car,
    color: 'bg-purple-500',
    trend: 'up'
  },
  {
    title: 'Avg. Trip Duration',
    value: '4.2 days',
    change: '+0.5 days',
    icon: Clock,
    color: 'bg-orange-500',
    trend: 'up'
  }
];

const recentBookings = [
  {
    id: 'B001',
    carName: 'Tesla Model 3',
    startDate: '2024-02-15',
    endDate: '2024-02-18',
    status: 'confirmed',
    amount: '$267'
  },
  {
    id: 'B002',
    carName: 'BMW X5',
    startDate: '2024-02-20',
    endDate: '2024-02-25',
    status: 'pending',
    amount: '$625'
  },
  {
    id: 'B003',
    carName: 'Mercedes C-Class',
    startDate: '2024-02-28',
    endDate: '2024-03-03',
    status: 'completed',
    amount: '$475'
  }
];

const statusColors = {
  confirmed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800'
};

const statusIcons = {
  confirmed: CheckCircle,
  pending: AlertCircle,
  completed: CheckCircle,
  cancelled: XCircle
};

import withAuth from '@/lib/with-auth';

function DashboardPageInner() {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { userProfile } = useAuth();
  const [bookings, setBookings] = useState<FirestoreBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to access your dashboard</h1>
          <Link href="/auth/login">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleResendVerification = async () => {
    try {
      if (!auth.currentUser) return;
      await sendEmailVerification(auth.currentUser);
      toast.success('Verification email sent. Please check your inbox.');
    } catch (e) {
      toast.error('Could not send verification email. Try again later.');
    }
  };

  const handleRefreshVerification = async () => {
    try {
      if (!auth.currentUser) return;
      await auth.currentUser.reload();
      const current = auth.currentUser;
      if (current) {
        dispatch(loginSuccess({
          id: current.uid,
          email: current.email || user?.email || '',
          name: current.displayName || user?.name || 'User',
          avatar: current.photoURL || user?.avatar,
          phone: current.phoneNumber || user?.phone,
          verified: !!current.emailVerified,
        }));
        if (current.emailVerified) {
          toast.success('Email verified!');
        } else {
          toast('Not verified yet. Please check your email.', { icon: '✉️' });
        }
      }
    } catch (e) {
      toast.error('Could not refresh status. Try again later.');
    }
  };

  useEffect(() => {
    // Early return if no user
    if (!user?.id) {
      setBookings([]);
      setBookingsLoading(false);
      return;
    }
    
    setBookingsLoading(true);
    
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', user.id),
        orderBy('createdAt', 'desc')
      );
      
      const unsub = onSnapshot(
        q, 
        (snap) => {
          const items = snap.docs.map((d) => ({ 
            id: d.id, 
            ...(d.data() as any) 
          })) as FirestoreBooking[];
          setBookings(items);
          setBookingsLoading(false);
        }, 
        (error) => {
          console.error('Error fetching bookings:', error);
          setBookingsLoading(false);
        }
      );
      
      // Cleanup function
      return () => unsub();
    } catch (error) {
      console.error('Error setting up bookings listener:', error);
      setBookingsLoading(false);
    }
  }, [user?.id]); 

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const { firestoreUtils } = await import('@/lib/firebase-utils');
      await firestoreUtils.updateDocument<FirestoreBooking>('bookings', bookingId, { status: 'cancelled' } as any);
      toast.success('Booking cancelled');
    } catch (e) {
      toast.error('Failed to cancel booking');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Email verification banner */}
        {isAuthenticated && user && !user.verified && (
          <div className="mb-6 rounded-xl border border-yellow-200 bg-yellow-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-yellow-800">
              Your email is not verified. Verify your email to unlock full features.
            </div>
            <div className="mt-3 sm:mt-0 flex gap-2">
              <Button size="sm" variant="outline" onClick={handleResendVerification}>Resend verification</Button>
              <Button size="sm" onClick={handleRefreshVerification}>I've verified, refresh</Button>
            </div>
          </div>
        )}
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your car rentals today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => (
            <div
              key={stat.title}
              className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.color} text-white`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  <span className="font-medium">{stat.change.split(' ')[0]}</span>
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">{stat.title}</div>
                <div className="text-xs text-gray-500 mt-1">{stat.change}</div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings (Firestore live) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Recent Bookings</h3>
              <Link href="/dashboard/bookings">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
            <div className="space-y-4">
              {bookingsLoading ? (
                <div className="text-sm text-gray-500">Loading bookings...</div>
              ) : bookings.length === 0 ? (
                <div className="text-sm text-gray-500">No bookings yet.</div>
              ) : (
                bookings.map((b, index) => {
                  const key = (b.status as keyof typeof statusColors) || 'confirmed';
                  const StatusIcon = statusIcons[key] || CheckCircle;
                  return (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                          <Car className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Booking #{b.id.slice(-6)}</h4>
                          <p className="text-sm text-gray-600">
                            {new Date(b.startDate).toLocaleDateString()} - {new Date(b.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center ${statusColors[key] || ''}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {String(b.status).charAt(0).toUpperCase() + String(b.status).slice(1)}
                        </span>
                        {b.status !== 'cancelled' && (
                          <Button variant="outline" size="sm" onClick={() => handleCancelBooking(b.id)}>Cancel</Button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Book New Car */}
            <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link href="/cars" className="block">
                  <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
                    <Car className="mr-2 h-4 w-4" />
                    Book New Car
                  </Button>
                </Link>
                
                <Link href="/dashboard/bookings" className="block">
                  <Button variant="outline" className="w-full">
                    <Calendar className="mr-2 h-4 w-4" />
                    View Bookings
                  </Button>
                </Link>
                
                <Link href="/dashboard/settings" className="block">
                  <Button variant="outline" className="w-full">
                    Manage Profile
                  </Button>
                </Link>
              </div>
            </div>

            {/* Profile Summary */}
            <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Name</span>
                  <span className="text-sm font-medium text-gray-900">{userProfile?.displayName || user?.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Email</span>
                  <span className="text-sm font-medium text-gray-900">{user?.email}</span>
                </div>
                {userProfile?.phoneNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Phone</span>
                    <span className="text-sm font-medium text-gray-900">{userProfile.phoneNumber}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Email Verified</span>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Verified</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">License Verified</span>
                  <div className="flex items-center text-yellow-600">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Pending</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Member Since</span>
                  <span className="text-sm font-medium text-gray-900">Jan 2024</span>
                </div>
              </div>
              
              <Button variant="outline" size="sm" className="w-full mt-4">
                Complete Verification
              </Button>
            </div>

            {/* Support */}
            <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
              <p className="text-sm text-gray-600 mb-4">
                Our support team is available 24/7 to assist you with any questions or concerns.
              </p>
              <Button variant="outline" className="w-full">
                Contact Support
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>}>
      <DashboardPageInner />
    </Suspense>
  );
}

export default withAuth(DashboardPage as any, false);