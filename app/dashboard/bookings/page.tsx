'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { motion } from 'framer-motion';
import { Car, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { FirestoreBooking } from '@/lib/firebase-types';
import withAuth from '@/lib/with-auth';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { sendBookingEmail } from '@/lib/notifications';
import dynamic from 'next/dynamic';
const ModifyModal = dynamic(() => import('./modify-modal'), { ssr: false, loading: () => null });
const ReviewModal = dynamic(() => import('./review-modal'), { ssr: false, loading: () => null });

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  active: 'bg-blue-100 text-blue-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusIcons: Record<string, any> = {
  pending: AlertCircle,
  confirmed: CheckCircle,
  active: CheckCircle,
  completed: CheckCircle,
  cancelled: XCircle,
};

function BookingsPageInner() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [bookings, setBookings] = useState<FirestoreBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<null | (FirestoreBooking & { id: string })>(null);
  const [reviewing, setReviewing] = useState<null | (FirestoreBooking & { id: string })>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const statusOk = filterStatus ? b.status === filterStatus : true;
      const query = search.trim().toLowerCase();
      const searchOk = query
        ? (b.pickupLocation?.toLowerCase().includes(query) || b.dropoffLocation?.toLowerCase().includes(query) || b.id.toLowerCase().includes(query))
        : true;
      return statusOk && searchOk;
    });
  }, [bookings, filterStatus, search]);

  const exportICS = () => {
    const lines: string[] = ['BEGIN:VCALENDAR', 'VERSION:2.0'];
    filtered.forEach((b) => {
      const uid = b.id;
      const dtStart = new Date(b.startDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const dtEnd = new Date(b.endDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push(`SUMMARY:Car Booking ${b.id.slice(-6)}`);
      lines.push(`DESCRIPTION:${b.pickupLocation} → ${b.dropoffLocation}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\n')], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bookings.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text('My Bookings', 14, 16);
      doc.setFontSize(10);
      let y = 24;
      filtered.forEach((b) => {
        doc.text(`ID: ${b.id}`, 14, y);
        y += 5;
        doc.text(`Dates: ${new Date(b.startDate).toLocaleDateString()} - ${new Date(b.endDate).toLocaleDateString()}`, 14, y);
        y += 5;
        doc.text(`Route: ${b.pickupLocation} -> ${b.dropoffLocation}`, 14, y);
        y += 5;
        doc.text(`Status: ${String(b.status)}`, 14, y);
        y += 8;
        if (y > 280) { doc.addPage(); y = 20; }
      });
      doc.save('bookings.pdf');
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.id)
    );
    const unsub = onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as FirestoreBooking[];
      // Sort client-side by createdAt desc, handling Firestore Timestamp or string
      items.sort((a: any, b: any) => {
        const aTime = a?.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a?.createdAt || 0).getTime();
        const bTime = b?.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b?.createdAt || 0).getTime();
        return bTime - aTime;
      });
      setBookings(items);
      setLoading(false);
    }, (err) => {
      // Surface Firestore errors to the user instead of silently failing
      // eslint-disable-next-line no-console
      console.error('Failed to load bookings:', err);
      toast.error('Failed to load bookings. Please try again later.');
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const updateStatus = async (bookingId: string, status: FirestoreBooking['status']) => {
    try {
      const { firestoreUtils } = await import('@/lib/firebase-utils');
      await firestoreUtils.updateDocument<FirestoreBooking>('bookings', bookingId, { status } as any);
      toast.success(`Booking ${status}`);
      const updated = bookings.find(b => b.id === bookingId);
      if (updated) {
        await sendBookingEmail({
          id: updated.id,
          startDate: updated.startDate,
          endDate: updated.endDate,
          pickupLocation: updated.pickupLocation,
          dropoffLocation: updated.dropoffLocation,
          totalPrice: updated.totalPrice,
          status: status,
        }, status as any);
      }
    } catch {
      toast.error('Failed to update booking');
    }
  };

  const canAdvance = (s: string) => s === 'pending' || s === 'confirmed' || s === 'active';
  const nextStatus = (s: string): FirestoreBooking['status'] =>
    s === 'pending' ? 'confirmed' : s === 'confirmed' ? 'active' : 'completed';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-600">Manage your bookings in real-time</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <select
              className="border rounded-md px-3 py-2 text-sm bg-white"
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              placeholder="Search by location..."
              className="border rounded-md px-3 py-2 text-sm bg-white"
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="outline" onClick={() => exportICS()}>Export .ics</Button>
            <Button variant="outline" onClick={() => exportPDF()}>Download PDF</Button>
          </div>
        </motion.div>

        <div className="space-y-4">
          {loading ? (
            <div className="text-sm text-gray-500">Loading...</div>
          ) : bookings.length === 0 ? (
            <div className="text-sm text-gray-500">No bookings yet.</div>
          ) : (
            filtered.map((b, index) => {
              const key = (b.status as string) || 'pending';
              const StatusIcon = statusIcons[key] || CheckCircle;
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-white/80 border border-white/20 backdrop-blur-sm rounded-xl shadow"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Car className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Booking #{b.id.slice(-6)}</div>
                      <div className="text-sm text-gray-600">{new Date(b.startDate).toLocaleDateString()} - {new Date(b.endDate).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">{b.pickupLocation} → {b.dropoffLocation}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center ${statusColors[key] || ''}`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {String(b.status).charAt(0).toUpperCase() + String(b.status).slice(1)}
                    </span>
                    {b.status !== 'cancelled' && (
                      <Button variant="outline" size="sm" onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => setEditing(b as any)}>Modify</Button>
                    {b.status === 'completed' && (
                      <Button size="sm" onClick={() => setReviewing(b as any)}>Review</Button>
                    )}
                    {canAdvance(key) && (
                      <Button size="sm" onClick={() => updateStatus(b.id, nextStatus(key))}>
                        Mark {nextStatus(key)}
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
        {editing && (
          <ModifyModal booking={editing} onClose={() => setEditing(null)} />
        )}
        {reviewing && (
          <ReviewModal booking={reviewing} onClose={() => setReviewing(null)} />
        )}
      </div>
    </div>
  );
}

function BookingsPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>}>
      <BookingsPageInner />
    </Suspense>
  );
}

export default withAuth(BookingsPage as any, false);


