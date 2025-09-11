'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FirestoreBooking } from '@/lib/firebase-types';
import { firestoreUtils } from '@/lib/firebase-utils';
import toast from 'react-hot-toast';

interface ModifyModalProps {
  booking: FirestoreBooking & { id: string };
  onClose: () => void;
}

export default function ModifyModal({ booking, onClose }: ModifyModalProps) {
  const [startDate, setStartDate] = useState(booking.startDate);
  const [endDate, setEndDate] = useState(booking.endDate);
  const [pickupLocation, setPickupLocation] = useState(booking.pickupLocation);
  const [dropoffLocation, setDropoffLocation] = useState(booking.dropoffLocation);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select valid dates');
      return;
    }
    setSaving(true);
    try {
      await firestoreUtils.updateDocument<FirestoreBooking>('bookings', booking.id, {
        startDate,
        endDate,
        pickupLocation,
        dropoffLocation,
        updatedAt: new Date().toISOString(),
        status: booking.status === 'cancelled' ? 'pending' : booking.status,
      } as any);
      toast.success('Booking updated');
      onClose();
    } catch {
      toast.error('Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-lg bg-white/90 backdrop-blur-md rounded-2xl border border-white/20 p-6 space-y-4">
        <div className="text-lg font-semibold">Modify Booking</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Start Date</label>
            <input type="date" className="w-full border rounded-lg px-3 py-2" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">End Date</label>
            <input type="date" className="w-full border rounded-lg px-3 py-2" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Pickup Location</label>
            <input className="w-full border rounded-lg px-3 py-2" value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Dropoff Location</label>
            <input className="w-full border rounded-lg px-3 py-2" value={dropoffLocation} onChange={(e) => setDropoffLocation(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </div>
      </div>
    </div>
  );
}


