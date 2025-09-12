// Simple email notification stubs. Replace with EmailJS or Cloud Functions.

export type BookingEmailType = 'created' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'modified';

interface BookingSummary {
  id: string;
  userEmail?: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  totalPrice: number;
  status: string;
}

export async function sendBookingEmail(booking: BookingSummary, type: BookingEmailType) {
  // First try EmailJS (client-side) if keys are present
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

  try {
    if (serviceId && templateId && publicKey) {
      const emailjs = (await import('@emailjs/browser')).default;
      await emailjs.send(
        serviceId,
        templateId,
        {
          booking_id: booking.id,
          start_date: booking.startDate,
          end_date: booking.endDate,
          pickup_location: booking.pickupLocation,
          dropoff_location: booking.dropoffLocation,
          total_price: booking.totalPrice,
          status: booking.status,
          type,
          to_email: booking.userEmail,
        },
        publicKey
      );
      return true;
    }
  } catch (e) {
    // fall through to Cloud Function
  }

  // Fallback: call backend route or Cloud Function endpoint (if configured)
  try {
    const endpoint = process.env.NEXT_PUBLIC_EMAIL_FUNCTION_URL; // e.g., callable HTTPS Cloud Function
    if (endpoint) {
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking, type }),
      });
      return true;
    }
  } catch {}

  return false;
}


