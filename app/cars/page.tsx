'use client';

import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Filter, Grid, List, SlidersHorizontal, X } from 'lucide-react';
import { RootState } from '@/store/store';
import type { Car } from '@/lib/types';
import { setFilters, filterCars, clearFilters, fetchCars } from '@/store/slices/carsSlice';
import CarCard from '@/components/cars/car-card';
import { ListingSkeleton } from '@/components/ui/loading-skeleton';
import { Button } from '@/components/ui/button';
import { sampleCars } from '@/lib/data';
import Link from 'next/link';

const categories = [
  { id: 'economy', label: 'Economy', count: 45 },
  { id: 'compact', label: 'Compact', count: 32 },
  { id: 'sedan', label: 'Sedan', count: 28 },
  { id: 'suv', label: 'SUV', count: 21 },
  { id: 'luxury', label: 'Luxury', count: 15 },
];

const features = [
  'GPS Navigation',
  'Bluetooth',
  'Air Conditioning',
  'Leather Seats',
  'Sunroof',
  'Heated Seats',
  'Backup Camera',
  'Apple CarPlay',
  'Android Auto',
  'Wireless Charging',
];

export default function CarsPage() {
  const dispatch = useDispatch();
  const { cars, filteredCars, filters, loading } = useSelector((state: RootState) => state.cars);
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    // fetch cars from Firestore on mount
    // @ts-ignore - dispatch typed in store
    dispatch(fetchCars());
  }, [dispatch]);

  useEffect(() => {
    dispatch(filterCars());
  }, [filters, dispatch]);

  const handleCategoryChange = (categoryId: string) => {
    const newCategories = filters.category.includes(categoryId)
      ? filters.category.filter(id => id !== categoryId)
      : [...filters.category, categoryId];
    
    dispatch(setFilters({ category: newCategories }));
  };

  const handleFeatureChange = (feature: string) => {
    const newFeatures = filters.features.includes(feature)
      ? filters.features.filter(f => f !== feature)
      : [...filters.features, feature];
    
    dispatch(setFilters({ features: newFeatures }));
  };

  const handlePriceRangeChange = (range: [number, number]) => {
    dispatch(setFilters({ priceRange: range }));
  };

  const clearAllFilters = () => {
    dispatch(clearFilters());
  };

  // If Firestore cars are loaded, use Redux-filtered list.
  // Otherwise, fall back to filtering `sampleCars` locally with the same rules.
  const applyLocalFilters = (input: Car[]) => {
    let list = input;
    if (filters.category.length > 0) {
      list = list.filter((car) => filters.category.includes(car.category));
    }
    if (filters.priceRange) {
      list = list.filter(
        (car) => car.pricePerDay >= filters.priceRange[0] && car.pricePerDay <= filters.priceRange[1]
      );
    }
    if (filters.features.length > 0) {
      list = list.filter((car) => filters.features.some((f) => car.features.includes(f)));
    }
    return list;
  };

  const baseCars = cars && cars.length > 0 ? filteredCars : applyLocalFilters(sampleCars);

  const sortedCars = [...baseCars].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.pricePerDay - b.pricePerDay;
      case 'price-high':
        return b.pricePerDay - a.pricePerDay;
      case 'rating':
        return b.rating - a.rating;
      case 'year':
        return b.year - a.year;
      default:
        return a.make.localeCompare(b.make);
    }
  });

  if (loading && filteredCars.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ListingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Available Cars</h1>
              <p className="text-gray-600">
                Found {sortedCars.length} cars matching your preferences
              </p>
            </div>
            
            {/* Controls */}
            <div className="flex items-center space-x-4">
              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="year">Newest First</option>
              </select>

              {/* View Toggle */}
              <div className="flex rounded-lg border border-gray-300 bg-white p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md ${
                    viewMode === 'grid' 
                      ? 'bg-blue-100 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md ${
                    viewMode === 'list' 
                      ? 'bg-blue-100 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <Button
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="md:hidden"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className={`${
            showFilters ? 'block' : 'hidden'
          } md:block w-full md:w-80 space-y-6`}>
            <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg">
              {/* Filter Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <SlidersHorizontal className="h-5 w-5 mr-2" />
                  Filters
                </h3>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={clearAllFilters}
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Clear All
                  </Button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="md:hidden p-1 rounded-md hover:bg-gray-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={filters.priceRange[1]}
                    onChange={(e) => handlePriceRangeChange([filters.priceRange[0], parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>${filters.priceRange[0]}</span>
                    <span>${filters.priceRange[1]}+</span>
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Categories</h4>
                <div className="space-y-2">
                  {categories.map(category => (
                    <label key={category.id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.category.includes(category.id)}
                        onChange={() => handleCategoryChange(category.id)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      />
                      <span className="ml-3 text-sm text-gray-700">
                        {category.label}
                        <span className="text-gray-500 ml-1">({category.count})</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Features</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {features.map(feature => (
                    <label key={feature} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.features.includes(feature)}
                        onChange={() => handleFeatureChange(feature)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      />
                      <span className="ml-3 text-sm text-gray-700">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Cars Grid */}
          <div className="flex-1">
            {sortedCars.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto h-32 w-32 text-gray-400 mb-6">
                  <Filter className="h-full w-full" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No cars found</h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters to see more results.
                </p>
                <Button onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`grid gap-6 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {sortedCars.map((car, index) => (
                  <motion.div
                    key={car.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Link href={`/cars/${car.id}`} className="block">
                      <CarCard car={car} />
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}