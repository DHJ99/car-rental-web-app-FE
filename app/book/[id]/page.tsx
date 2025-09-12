'use client';

import { useState } from 'react';
import withAuth from '@/lib/with-auth';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Fuel, 
  Zap, 
  CheckCircle, 
  ArrowLeft,
  CreditCard,
  Shield
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { sampleCars } from '@/lib/data';
import { addBooking } from '@/store/slices/bookingsSlice';
import { auth } from '@/lib/firebase';
import { bookingUtils } from '@/lib/firebase-utils';

const bookingSchema = z.object({
  startDate: z.string().min(1, 'Pick-up date is required'),
  endDate: z.string().min(1, 'Drop-off date is required'),
  pickupLocation: z.string().min(1, 'Pick-up location is required'),
  dropoffLocation: z.string().min(1, 'Drop-off location is required'),
  addOns: z.array(z.string()).optional(),
});

type BookingForm = z.infer<typeof bookingSchema>;

const addOns = [
  { id: 'gps', name: 'GPS Navigation', price: 5, description: 'Turn-by-turn navigation system' },
  { id: 'wifi', name: 'Mobile WiFi', price: 8, description: 'High-speed internet hotspot' },
  { id: 'child-seat', name: 'Child Seat', price: 10, description: 'Safety seat for children' },
  { id: 'insurance', name: 'Premium Insurance', price: 15, description: 'Comprehensive coverage' },
  { id: 'driver', name: 'Additional Driver', price: 12, description: 'Add a second authorized driver' },
];

interface BookingPageProps {
  params: {
    id: string;
  };
}

function BookingPage({ params }: BookingPageProps) {
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  const car = sampleCars.find(c => c.id === params.id);
  
  if (!car) {
    notFound();
  }

  const { register, handleSubmit, formState: { errors }, watch } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateAddOnTotal = () => {
    return selectedAddOns.reduce((total, addOnId) => {
      const addOn = addOns.find(a => a.id === addOnId);
      return total + (addOn ? addOn.price * calculateDays() : 0);
    }, 0);
  };

  const calculateTotal = () => {
    const days = calculateDays();
    const carTotal = car.pricePerDay * days;
    const addOnTotal = calculateAddOnTotal();
    return carTotal + addOnTotal;
  };

  const handleAddOnChange = (addOnId: string) => {
    setSelectedAddOns(prev => 
      prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const onSubmit = async (data: BookingForm) => {
    setIsLoading(true);
    
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        toast.error('You must be signed in to book.');
        return;
      }

      // Save to Firestore (no blocking calls before this point)
      await bookingUtils.createBooking({
        userId: currentUser.uid,
        carId: car.id,
        startDate: data.startDate,
        endDate: data.endDate,
        pickupLocation: data.pickupLocation,
        dropoffLocation: data.dropoffLocation,
        totalPrice: calculateTotal(),
        status: 'pending',
        addOns: selectedAddOns.map(id => addOns.find(a => a.id === id)?.name || '').filter(Boolean),
        updatedAt: '', // placeholder, serverTimestamp set in createDocument
      } as any);

      // Preserve existing Redux/local flow
      const localBooking = {
        id: `booking-${Date.now()}`,
        userId: currentUser.uid,
        carId: car.id,
        startDate: data.startDate,
        endDate: data.endDate,
        pickupLocation: data.pickupLocation,
        dropoffLocation: data.dropoffLocation,
        totalPrice: calculateTotal(),
        status: 'pending' as const,
        addOns: selectedAddOns.map(id => addOns.find(a => a.id === id)?.name || '').filter(Boolean),
        createdAt: new Date().toISOString(),
      };
      dispatch(addBooking(localBooking));
      toast.success('Booking confirmed successfully!');
      router.push('/dashboard');
    } catch (error) {
      toast.error('Booking failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <Link href={`/cars/${car.id}`} className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Car Details</span>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Booking Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Car Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Booking</h1>
              
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <Image
                  src={car.imageUrls[0]}
                  alt={`${car.make} ${car.model}`}
                  width={120}
                  height={80}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {car.make} {car.model} {car.year}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {car.specifications.seating} seats
                    </div>
                    <div className="flex items-center">
                      {car.specifications.fuelType === 'Electric' ? (
                        <Zap className="h-4 w-4 mr-1" />
                      ) : (
                        <Fuel className="h-4 w-4 mr-1" />
                      )}
                      {car.specifications.fuelType}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-blue-600">${car.pricePerDay}</div>
                  <div className="text-sm text-gray-600">per day</div>
                </div>
              </div>
            </motion.div>

            {/* Booking Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Date Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pick-up Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        {...register('startDate')}
                        type="date"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 ${
                          errors.startDate 
                            ? 'border-red-300 focus:ring-red-500' 
                            : 'border-gray-300 focus:ring-blue-500'
                        } focus:ring-2 focus:outline-none`}
                      />
                    </div>
                    {errors.startDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Drop-off Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        {...register('endDate')}
                        type="date"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 ${
                          errors.endDate 
                            ? 'border-red-300 focus:ring-red-500' 
                            : 'border-gray-300 focus:ring-blue-500'
                        } focus:ring-2 focus:outline-none`}
                      />
                    </div>
                    {errors.endDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
                    )}
                  </div>
                </div>

                {/* Location Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pick-up Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        {...register('pickupLocation')}
                        type="text"
                        placeholder="Enter pick-up location"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 ${
                          errors.pickupLocation 
                            ? 'border-red-300 focus:ring-red-500' 
                            : 'border-gray-300 focus:ring-blue-500'
                        } focus:ring-2 focus:outline-none`}
                      />
                    </div>
                    {errors.pickupLocation && (
                      <p className="mt-1 text-sm text-red-600">{errors.pickupLocation.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Drop-off Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        {...register('dropoffLocation')}
                        type="text"
                        placeholder="Enter drop-off location"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-200 ${
                          errors.dropoffLocation 
                            ? 'border-red-300 focus:ring-red-500' 
                            : 'border-gray-300 focus:ring-blue-500'
                        } focus:ring-2 focus:outline-none`}
                      />
                    </div>
                    {errors.dropoffLocation && (
                      <p className="mt-1 text-sm text-red-600">{errors.dropoffLocation.message}</p>
                    )}
                  </div>
                </div>

                {/* Add-ons */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Add-ons & Extras</h3>
                  <div className="space-y-3">
                    {addOns.map((addOn) => (
                      <div
                        key={addOn.id}
                        className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                          selectedAddOns.includes(addOn.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleAddOnChange(addOn.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              checked={selectedAddOns.includes(addOn.id)}
                              onChange={() => handleAddOnChange(addOn.id)}
                              className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                            />
                            <div>
                              <h4 className="font-medium text-gray-900">{addOn.name}</h4>
                              <p className="text-sm text-gray-600">{addOn.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">${addOn.price}</div>
                            <div className="text-xs text-gray-600">per day</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </motion.div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="sticky top-24 backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
              
              {startDate && endDate && (
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Rental period</span>
                    <span>{calculateDays()} days</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Car rental (${car.pricePerDay}/day)</span>
                    <span>${car.pricePerDay * calculateDays()}</span>
                  </div>
                  
                  {selectedAddOns.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-700">Add-ons:</div>
                      {selectedAddOns.map(addOnId => {
                        const addOn = addOns.find(a => a.id === addOnId);
                        if (!addOn) return null;
                        return (
                          <div key={addOnId} className="flex justify-between text-sm text-gray-600">
                            <span>{addOn.name}</span>
                            <span>${addOn.price * calculateDays()}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-blue-600">${calculateTotal()}</span>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleSubmit(onSubmit)}
                disabled={isLoading || !startDate || !endDate}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 mb-4"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Confirm Booking
                  </>
                )}
              </Button>

              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center">
                  <Shield className="h-3 w-3 mr-1" />
                  <span>Free cancellation up to 24 hours</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  <span>Instant confirmation</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default withAuth<BookingPageProps>(BookingPage, true);