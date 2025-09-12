import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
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

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const car = sampleCars.find((c) => c.id === params.id);
  if (!car) return { title: 'Car not found – RentLux' };
  const title = `${car.make} ${car.model} ${car.year} – RentLux`;
  const description = `Rent the ${car.make} ${car.model} ${car.year}. ${car.specifications.seating} seats · ${car.specifications.fuelType} · ${car.specifications.transmission}. From $${car.pricePerDay}/day.`;
  const images = car.imageUrls?.length ? [{ url: car.imageUrls[0] }] : undefined;
  const url = `https://rentlux.netlify.app/cars/${car.id}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images?.[0]?.url ? [images[0].url] : undefined,
    },
    alternates: { canonical: url },
  };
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