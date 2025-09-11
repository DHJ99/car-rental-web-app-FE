import { Car, Booking } from './types';

export const sampleCars: Car[] = [
  {
    id: '1',
    make: 'Tesla',
    model: 'Model 3',
    year: 2024,
    category: 'luxury',
    pricePerDay: 89,
    imageUrls: [
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/3617500/pexels-photo-3617500.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['Electric', 'Autopilot', 'Premium Audio', 'Heated Seats', 'Supercharging'],
    specifications: {
      engine: 'Electric Motor',
      transmission: 'Single Speed',
      fuelType: 'Electric',
      seating: 5,
      mileage: '358 miles range'
    },
    rating: 4.9,
    reviewCount: 247,
    available: true,
    location: 'San Francisco'
  },
  {
    id: '2',
    make: 'BMW',
    model: 'X5',
    year: 2023,
    category: 'suv',
    pricePerDay: 125,
    imageUrls: [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/1974596/pexels-photo-1974596.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['AWD', 'Luxury Interior', 'Navigation', 'Panoramic Roof', 'Premium Sound'],
    specifications: {
      engine: '3.0L Turbo I6',
      transmission: '8-Speed Automatic',
      fuelType: 'Gasoline',
      seating: 7,
      mileage: '23 mpg combined'
    },
    rating: 4.7,
    reviewCount: 189,
    available: true,
    location: 'Los Angeles'
  },
  {
    id: '3',
    make: 'Mercedes',
    model: 'C-Class',
    year: 2023,
    category: 'sedan',
    pricePerDay: 95,
    imageUrls: [
      'https://images.pexels.com/photos/3764984/pexels-photo-3764984.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/2920064/pexels-photo-2920064.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['Leather Seats', 'Navigation', 'Blind Spot', 'Apple CarPlay', 'LED Lights'],
    specifications: {
      engine: '2.0L Turbo I4',
      transmission: '9G-Tronic',
      fuelType: 'Gasoline',
      seating: 5,
      mileage: '28 mpg combined'
    },
    rating: 4.6,
    reviewCount: 156,
    available: true,
    location: 'New York'
  },
  {
    id: '4',
    make: 'Toyota',
    model: 'Camry',
    year: 2024,
    category: 'sedan',
    pricePerDay: 59,
    imageUrls: [
      'https://images.pexels.com/photos/3764984/pexels-photo-3764984.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/1164778/pexels-photo-1164778.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['Hybrid', 'Safety Sense 2.0', 'Wireless Charging', 'Lane Keep', 'Cruise Control'],
    specifications: {
      engine: '2.5L Hybrid I4',
      transmission: 'eCVT',
      fuelType: 'Hybrid',
      seating: 5,
      mileage: '52 mpg combined'
    },
    rating: 4.4,
    reviewCount: 203,
    available: true,
    location: 'Seattle'
  },
  {
    id: '5',
    make: 'Audi',
    model: 'Q7',
    year: 2023,
    category: 'suv',
    pricePerDay: 135,
    imageUrls: [
      'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/1974596/pexels-photo-1974596.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['Quattro AWD', 'Virtual Cockpit', 'Air Suspension', 'Bang & Olufsen', 'Matrix LED'],
    specifications: {
      engine: '3.0L Turbo V6',
      transmission: '8-Speed Tiptronic',
      fuelType: 'Gasoline',
      seating: 7,
      mileage: '22 mpg combined'
    },
    rating: 4.8,
    reviewCount: 134,
    available: true,
    location: 'Miami'
  },
  {
    id: '6',
    make: 'Honda',
    model: 'Civic',
    year: 2024,
    category: 'compact',
    pricePerDay: 45,
    imageUrls: [
      'https://images.pexels.com/photos/1164778/pexels-photo-1164778.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    ],
    features: ['Honda Sensing', 'Android Auto', 'Rearview Camera', 'Keyless Entry', 'Eco Mode'],
    specifications: {
      engine: '2.0L I4',
      transmission: 'CVT',
      fuelType: 'Gasoline',
      seating: 5,
      mileage: '35 mpg combined'
    },
    rating: 4.3,
    reviewCount: 291,
    available: true,
    location: 'Chicago'
  }
];

export const sampleBookings: Booking[] = [
  {
    id: 'b1',
    userId: 'user1',
    carId: '1',
    startDate: '2024-02-15',
    endDate: '2024-02-18',
    pickupLocation: 'San Francisco Airport',
    dropoffLocation: 'San Francisco Airport',
    totalPrice: 267,
    status: 'confirmed',
    addOns: ['GPS', 'Child Seat'],
    createdAt: '2024-02-10'
  }
];