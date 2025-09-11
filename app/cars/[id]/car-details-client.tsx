'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Star, 
  Users, 
  Fuel, 
  Zap, 
  Calendar, 
  MapPin, 
  Shield, 
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import CarCard from '@/components/cars/car-card';
import { Car } from '@/lib/types';
import { reviewUtils } from '@/lib/firebase-utils';
import { FirestoreReview } from '@/lib/firebase-types';

interface CarDetailsClientProps {
  car: Car;
  similarCars: Car[];
  reviews: Array<{
    id: number;
    name: string;
    rating: number;
    comment: string;
    date: string;
    avatar: string;
  }>;
}

export default function CarDetailsClient({ car, similarCars, reviews }: CarDetailsClientProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [selectedDates, setSelectedDates] = useState({
    startDate: '',
    endDate: ''
  });
  const [liveReviews, setLiveReviews] = useState<FirestoreReview[]>([]);

  useEffect(() => {
    let mounted = true;
    reviewUtils.getReviewsForCar(car.id).then((r) => { if (mounted) setLiveReviews(r); });
    return () => { mounted = false; };
  }, [car.id]);

  const avgRating = useMemo(() => {
    const all: any[] = liveReviews.length ? liveReviews : (reviews as any);
    if (!all || all.length === 0) return car.rating;
    const sum = all.reduce((acc, r) => acc + (r.rating || 0), 0);
    return Math.round((sum / all.length) * 10) / 10;
  }, [liveReviews, reviews, car.rating]);

  const calculatePrice = () => {
    if (!selectedDates.startDate || !selectedDates.endDate) return 0;
    const start = new Date(selectedDates.startDate);
    const end = new Date(selectedDates.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days * car.pricePerDay;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link href="/cars" className="hover:text-blue-600">Cars</Link>
            <span>/</span>
            <span className="text-gray-900">{car.make} {car.model}</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="backdrop-blur-sm bg-white/80 rounded-2xl overflow-hidden border border-white/20 shadow-xl"
            >
              <div className="relative">
                <Image
                  src={car.imageUrls[selectedImageIndex]}
                  alt={`${car.make} ${car.model}`}
                  width={800}
                  height={500}
                  className="w-full h-96 object-cover"
                />
                
                {/* Navigation Arrows */}
                {car.imageUrls.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === 0 
                          ? car.imageUrls.length - 1 
                          : selectedImageIndex - 1
                      )}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
                    >
                      <ChevronLeft className="h-6 w-6 text-white" />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex(
                        selectedImageIndex === car.imageUrls.length - 1 
                          ? 0 
                          : selectedImageIndex + 1
                      )}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
                    >
                      <ChevronRight className="h-6 w-6 text-white" />
                    </button>
                  </>
                )}

                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex space-x-2">
                  <button
                    onClick={() => setLiked(!liked)}
                    className="p-3 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        liked ? 'fill-red-500 text-red-500' : 'text-white'
                      }`}
                    />
                  </button>
                  <button className="p-3 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors">
                    <Share2 className="h-5 w-5 text-white" />
                  </button>
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800 backdrop-blur-sm">
                    {car.category.charAt(0).toUpperCase() + car.category.slice(1)}
                  </span>
                </div>
              </div>

              {/* Thumbnail Navigation */}
              {car.imageUrls.length > 1 && (
                <div className="p-4 flex space-x-2 overflow-x-auto">
                  {car.imageUrls.map((url, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImageIndex === index
                          ? 'border-blue-500'
                          : 'border-gray-200'
                      }`}
                    >
                      <Image
                        src={url}
                        alt={`${car.make} ${car.model} ${index + 1}`}
                        width={80}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Car Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {car.make} {car.model} {car.year}
                  </h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {car.location}
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                      {avgRating} ({(liveReviews.length || car.reviewCount)} reviews)
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    ${car.pricePerDay}
                  </div>
                  <div className="text-sm text-gray-600">per day</div>
                </div>
              </div>

              {/* Key Specifications */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">{car.specifications.seating}</div>
                    <div className="text-xs text-gray-600">Seats</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  {car.specifications.fuelType === 'Electric' ? (
                    <Zap className="h-5 w-5 text-green-600" />
                  ) : (
                    <Fuel className="h-5 w-5 text-gray-600" />
                  )}
                  <div>
                    <div className="font-medium">{car.specifications.fuelType}</div>
                    <div className="text-xs text-gray-600">Fuel</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium">{car.specifications.transmission}</div>
                  <div className="text-xs text-gray-600">Transmission</div>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium">{car.specifications.mileage}</div>
                  <div className="text-xs text-gray-600">Efficiency</div>
                </div>
              </div>

              {/* Features */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((feature, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed">
                  Experience the perfect blend of luxury, performance, and efficiency with the {car.make} {car.model}. 
                  This {car.year} model comes equipped with premium features and the latest technology to ensure 
                  a comfortable and memorable driving experience. Whether for business or leisure, this vehicle 
                  delivers exceptional performance and style.
                </p>
              </div>
            </motion.div>

            {/* Reviews Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Customer Reviews</h3>
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{avgRating}</span>
                  <span className="text-gray-600">({(liveReviews.length || car.reviewCount)} reviews)</span>
                </div>
              </div>
              {/* Rating breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <BreakdownItem label="Cleanliness" value={Math.round(((liveReviews.reduce((a, r) => a + (r.breakdown?.cleanliness || 0), 0)) / Math.max(liveReviews.length, 1)) * 10) / 10} />
                <BreakdownItem label="Performance" value={Math.round(((liveReviews.reduce((a, r) => a + (r.breakdown?.performance || 0), 0)) / Math.max(liveReviews.length, 1)) * 10) / 10} />
                <BreakdownItem label="Value" value={Math.round(((liveReviews.reduce((a, r) => a + (r.breakdown?.value || 0), 0)) / Math.max(liveReviews.length, 1)) * 10) / 10} />
              </div>

              <div className="space-y-4">
                {(liveReviews.length ? liveReviews : []).map((review) => (
                  <div key={review.id} className="border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
                    <div className="flex items-start space-x-4">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-green-500 text-white flex items-center justify-center text-sm">{review.userId.slice(0,2).toUpperCase()}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-gray-900">User</h4>
                          <div className="flex items-center space-x-1">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                        {review.title && <div className="text-sm font-medium text-gray-800">{review.title}</div>}
                        <p className="text-gray-700 mb-1">{review.comment}</p>
                        <div className="text-xs text-gray-500 flex items-center justify-between">
                          <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                          <button
                            onClick={async () => {
                              try { await reviewUtils.flagReview(review.id, true); alert('Review flagged for moderation'); } catch {}
                            }}
                            className="text-red-600 hover:underline"
                          >
                            Flag
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {(!liveReviews.length) && (
                  <div className="text-sm text-gray-500">No reviews yet.</div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="sticky top-24 backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-xl"
            >
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  ${car.pricePerDay}
                </div>
                <div className="text-gray-600">per day</div>
              </div>

              {/* Date Selection */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pick-up Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="date"
                      value={selectedDates.startDate}
                      onChange={(e) => setSelectedDates(prev => ({ ...prev, startDate: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Drop-off Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="date"
                      value={selectedDates.endDate}
                      onChange={(e) => setSelectedDates(prev => ({ ...prev, endDate: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Price Calculation */}
              {selectedDates.startDate && selectedDates.endDate && (
                <div className="space-y-2 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Price per day</span>
                    <span>${car.pricePerDay}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Number of days</span>
                    <span>{Math.ceil((new Date(selectedDates.endDate).getTime() - new Date(selectedDates.startDate).getTime()) / (1000 * 60 * 60 * 24))}</span>
                  </div>
                  <div className="flex justify-between font-medium text-lg border-t border-gray-300 pt-2">
                    <span>Total</span>
                    <span>${calculatePrice()}</span>
                  </div>
                </div>
              )}

              {/* Book Button */}
              <Link href={`/book/${car.id}`}>
                <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 mb-4">
                  Book This Car
                </Button>
              </Link>

              <div className="text-center">
                <div className="flex items-center justify-center text-sm text-gray-600 mb-2">
                  <Shield className="h-4 w-4 mr-1" />
                  Free cancellation up to 24 hours
                </div>
                <div className="text-xs text-gray-500">
                  Best price guarantee
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Similar Cars Section */}
        {similarCars.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Similar Cars
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarCars.map(similarCar => (
                <CarCard key={similarCar.id} car={similarCar} />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function BreakdownItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
      <span className="text-sm text-gray-700">{label}</span>
      <span className="text-sm font-medium text-gray-900">{Number.isFinite(value) && value > 0 ? value.toFixed(1) : '-'}</span>
    </div>
  );
}