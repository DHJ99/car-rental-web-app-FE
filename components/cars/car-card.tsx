'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Heart, Users, Fuel, Zap } from 'lucide-react';
import { Car } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { reviewUtils } from '@/lib/firebase-utils';

interface CarCardProps {
  car: Car;
  featured?: boolean;
}

export default function CarCard({ car, featured = false }: CarCardProps) {
  const [liked, setLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const reviews = await reviewUtils.getReviewsForCar(car.id);
        if (!mounted) return;
        if (reviews.length) {
          const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
          setAvgRating(Math.round((sum / reviews.length) * 10) / 10);
          setReviewCount(reviews.length);
        } else {
          setAvgRating(null);
          setReviewCount(0);
        }
      } catch {
        /* noop */
      }
    })();
    return () => { mounted = false; };
  }, [car.id]);

  const categoryColors = {
    economy: 'bg-green-100 text-green-800',
    compact: 'bg-blue-100 text-blue-800',
    sedan: 'bg-purple-100 text-purple-800',
    suv: 'bg-orange-100 text-orange-800',
    luxury: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className={`group backdrop-blur-sm bg-white/10 border border-white/20 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 ${
        featured ? 'md:col-span-2' : ''
      }`}
    >
      {/* Image Section */}
      <div className="relative overflow-hidden">
        {!imageLoaded && (
          <div className="animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 aspect-[4/3] w-full" />
        )}
        <Image
          src={car.imageUrls[0]}
          alt={`${car.make} ${car.model}`}
          width={400}
          height={300}
          className={`w-full aspect-[4/3] object-cover group-hover:scale-110 transition-transform duration-500 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Overlay Elements */}
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 text-xs font-medium rounded-full ${categoryColors[car.category]}`}>
            {car.category.charAt(0).toUpperCase() + car.category.slice(1)}
          </span>
        </div>
        
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors duration-200"
        >
          <Heart
            className={`h-4 w-4 ${
              liked ? 'fill-red-500 text-red-500' : 'text-white'
            } transition-colors duration-200`}
          />
        </button>

        {/* Price Badge */}
        <div className="absolute bottom-4 right-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl font-bold">
          ${car.pricePerDay}
          <span className="text-xs font-normal">/day</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 space-y-4">
        {/* Title and Rating */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
              {car.make} {car.model}
            </h3>
            <p className="text-gray-600 text-sm">{car.year} • {car.location}</p>
          </div>
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-gray-700">{avgRating ?? car.rating}</span>
            <span className="text-xs text-gray-500">({reviewCount || car.reviewCount})</span>
          </div>
        </div>

        {/* Car Specs */}
        <div className="flex items-center space-x-4 text-sm text-gray-600">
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

        {/* Features */}
        <div className="flex flex-wrap gap-2">
          {car.features.slice(0, 3).map((feature, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md"
            >
              {feature}
            </span>
          ))}
          {car.features.length > 3 && (
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
              +{car.features.length - 3} more
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-2">
          <Link href={`/cars/${car.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
          <Link href={`/book/${car.id}`} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
              Book Now
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}