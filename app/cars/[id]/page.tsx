import { notFound } from 'next/navigation';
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
import { sampleCars } from '@/lib/data';
import CarDetailsClient from './car-details-client';

export async function generateStaticParams() {
  return sampleCars.map((car) => ({
    id: car.id,
  }));
}

interface CarDetailsPageProps {
  params: {
    id: string;
  };
}

export default function CarDetailsPage({ params }: CarDetailsPageProps) {
  const car = sampleCars.find(c => c.id === params.id);
  
  if (!car) {
    notFound();
  }

  const similarCars = sampleCars.filter(c => c.id !== params.id && c.category === car.category).slice(0, 3);

  const reviews = [
    {
      id: 1,
      name: 'Alex Thompson',
      rating: 5,
      comment: 'Fantastic car and excellent service. The vehicle was in perfect condition.',
      date: '2024-01-15',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
    },
    {
      id: 2,
      name: 'Maria Garcia',
      rating: 5,
      comment: 'Amazing experience! The booking process was smooth and the car exceeded expectations.',
      date: '2024-01-10',
      avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
    },
  ];

  return <CarDetailsClient car={car} similarCars={similarCars} reviews={reviews} />;
}