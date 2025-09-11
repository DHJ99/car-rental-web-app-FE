export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  category: 'economy' | 'compact' | 'sedan' | 'suv' | 'luxury';
  pricePerDay: number;
  imageUrls: string[];
  features: string[];
  specifications: {
    engine: string;
    transmission: string;
    fuelType: string;
    seating: number;
    mileage: string;
  };
  rating: number;
  reviewCount: number;
  available: boolean;
  location: string;
}

export interface Booking {
  id: string;
  userId: string;
  carId: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  addOns: string[];
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  verified: boolean;
}

export interface SearchFilters {
  location: string;
  startDate: string | null;
  endDate: string | null;
  category: string[];
  priceRange: [number, number];
  features: string[];
}