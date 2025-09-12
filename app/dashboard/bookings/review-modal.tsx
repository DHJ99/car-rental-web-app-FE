'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FirestoreBooking, FirestoreReview } from '@/lib/firebase-types';
import { reviewUtils } from '@/lib/firebase-utils';
import toast from 'react-hot-toast';
import { auth } from '@/lib/firebase';

interface ReviewModalProps {
  booking: (FirestoreBooking & { id: string });
  onClose: () => void;
}

export default function ReviewModal({ booking, onClose }: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [cleanliness, setCleanliness] = useState<number>(5);
  const [performance, setPerformance] = useState<number>(5);
  const [value, setValue] = useState<number>(5);
  const [title, setTitle] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!rating || rating < 1) {
      toast.error('Please select a rating');
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      toast.error('You must be signed in to submit a review');
      return;
    }
    setSaving(true);
    try {
      const payload: Omit<FirestoreReview, 'id' | 'createdAt'> = {
        carId: booking.carId,
        userId: user.uid,
        bookingId: booking.id,
        rating,
        breakdown: { cleanliness, performance, value },
        title: title?.trim() || undefined,
        comment: comment.trim(),
        flagged: false,
      } as any;
      await reviewUtils.addReview(payload);
      toast.success('Thanks for your review!');
      onClose();
    } catch {
      toast.error('Failed to submit review');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-xl bg-white/90 backdrop-blur-md rounded-2xl border border-white/20 p-6 space-y-4">
        <div className="text-lg font-semibold">Rate your experience</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Overall Rating (1-5)</label>
            <input type="number" min={1} max={5} className="w-full border rounded-lg px-3 py-2" value={rating} onChange={(e) => setRating(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Cleanliness</label>
            <input type="number" min={1} max={5} className="w-full border rounded-lg px-3 py-2" value={cleanliness} onChange={(e) => setCleanliness(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Performance</label>
            <input type="number" min={1} max={5} className="w-full border rounded-lg px-3 py-2" value={performance} onChange={(e) => setPerformance(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Value</label>
            <input type="number" min={1} max={5} className="w-full border rounded-lg px-3 py-2" value={value} onChange={(e) => setValue(Number(e.target.value))} />
          </div>
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Title (optional)</label>
          <input className="w-full border rounded-lg px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Comment</label>
          <textarea rows={4} className="w-full border rounded-lg px-3 py-2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share details about cleanliness, performance and value..." />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={handleSubmit} disabled={saving || comment.trim().length === 0}>{saving ? 'Submitting...' : 'Submit Review'}</Button>
        </div>
      </div>
    </div>
  );
}


