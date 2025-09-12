'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { setFilters } from '@/store/slices/carsSlice';

export default function SearchBar() {
  const dispatch = useDispatch();
  const [searchData, setSearchData] = useState({
    location: '',
    startDate: '',
    endDate: '',
    passengers: '2'
  });

  const handleSearch = () => {
    dispatch(setFilters({
      location: searchData.location,
      startDate: searchData.startDate || null,
      endDate: searchData.endDate || null,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="backdrop-blur-sm bg-white/90 rounded-2xl shadow-2xl border border-white/20 p-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Location */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pick-up Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchData.location}
              onChange={(e) => setSearchData(prev => ({ ...prev, location: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter city or airport"
            />
          </div>
        </div>

        {/* Pick-up Date */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pick-up Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="date"
              value={searchData.startDate}
              onChange={(e) => setSearchData(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Drop-off Date */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Drop-off Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="date"
              value={searchData.endDate}
              onChange={(e) => setSearchData(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <Button
            onClick={handleSearch}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 px-6 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Search className="h-5 w-5 mr-2" />
            Search Cars
          </Button>
        </div>
      </div>
    </motion.div>
  );
}