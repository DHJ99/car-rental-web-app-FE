'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Plane, Clock, Shield, MapPin, CheckCircle, ArrowRight, Car, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

const benefits = [
  {
    title: 'Meet & Greet Service',
    description: 'Professional drivers will meet you at arrivals with your name sign for seamless pickup.',
    icon: MapPin,
  },
  {
    title: '24/7 Availability',
    description: 'Round-the-clock service for early morning and late night flights.',
    icon: Clock,
  },
  {
    title: 'Flight Monitoring',
    description: 'We track your flight status and adjust pickup times for delays automatically.',
    icon: Plane,
  },
  {
    title: 'Premium Vehicles',
    description: 'Choose from our fleet of luxury sedans, SUVs, and executive vehicles.',
    icon: Car,
  },
];

const airports = [
  {
    name: 'San Francisco International (SFO)',
    code: 'SFO',
    distance: '14 miles from downtown',
    features: ['Curbside pickup', 'Terminal meet & greet', 'Premium lounge access'],
  },
  {
    name: 'Los Angeles International (LAX)',
    code: 'LAX',
    distance: '18 miles from downtown',
    features: ['All terminals covered', 'Express pickup zones', '24/7 availability'],
  },
  {
    name: 'John F. Kennedy (JFK)',
    code: 'JFK',
    distance: '26 miles from Manhattan',
    features: ['Professional chauffeurs', 'Flight tracking', 'Luxury fleet'],
  },
];

export default function AirportPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white py-20">
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                Airport <span className="text-green-400">Transfer</span> Service
              </h1>
              <p className="text-xl mb-8 opacity-90 leading-relaxed">
                Seamless airport transfers with professional drivers, luxury vehicles, and 
                personalized service. Start your journey in comfort and style.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/cars">
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                    Book Transfer Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  <Phone className="mr-2 h-5 w-5" />
                  Call for Booking
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <Image
                  src="https://images.pexels.com/photos/3764984/pexels-photo-3764984.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1"
                  alt="Airport Transfer Service"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
            >
              Why Choose Our <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">Airport Service</span>?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              Experience stress-free airport transfers with our premium service features
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="backdrop-blur-sm bg-white/60 rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 text-center"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-green-500">
                  <benefit.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{benefit.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Airports Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
            >
              Airports We <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">Serve</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              Professional transfer services at major airports nationwide
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {airports.map((airport, index) => (
              <motion.div
                key={airport.code}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="backdrop-blur-sm bg-white/80 rounded-2xl p-8 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full text-white text-xl font-bold mb-4">
                    {airport.code}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{airport.name}</h3>
                  <p className="text-gray-600">{airport.distance}</p>
                </div>
                
                <ul className="space-y-3">
                  {airport.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <CheckCircle className="h-4 w-4 mr-3 text-green-500" />
                      <span className="text-gray-700 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
            >
              How It Works
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              Simple steps to book your airport transfer
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Book Online', description: 'Select your pickup location, destination, and preferred vehicle type' },
              { step: '2', title: 'Flight Details', description: 'Provide your flight information for accurate timing and monitoring' },
              { step: '3', title: 'Meet Your Driver', description: 'Your professional driver will meet you at the designated pickup point' },
              { step: '4', title: 'Enjoy the Ride', description: 'Relax in comfort while we handle the traffic and navigation' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="text-center"
              >
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-2xl font-bold">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
            >
              Transparent <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">Pricing</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 max-w-2xl mx-auto"
            >
              No hidden fees, no surge pricing - just honest, upfront rates
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { type: 'Economy', price: '$45', features: ['Sedan vehicle', 'Professional driver', 'Flight monitoring', 'Meet & greet'] },
              { type: 'Premium', price: '$65', features: ['Luxury sedan', 'Premium service', 'Flight monitoring', 'Meet & greet', 'Complimentary water'] },
              { type: 'Executive', price: '$95', features: ['Executive SUV', 'Chauffeur service', 'Flight monitoring', 'VIP meet & greet', 'Premium amenities', 'Priority booking'] },
            ].map((plan, index) => (
              <motion.div
                key={plan.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className={`backdrop-blur-sm rounded-2xl p-8 border shadow-lg hover:shadow-xl transition-all duration-300 ${
                  index === 1 
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-400 scale-105' 
                    : 'bg-white/80 border-white/20'
                }`}
              >
                <div className="text-center mb-8">
                  <h3 className={`text-2xl font-bold mb-2 ${index === 1 ? 'text-white' : 'text-gray-900'}`}>
                    {plan.type}
                  </h3>
                  <div className={`text-3xl font-bold ${index === 1 ? 'text-green-200' : 'text-blue-600'}`}>
                    {plan.price}
                  </div>
                  <p className={`text-sm ${index === 1 ? 'text-blue-100' : 'text-gray-600'}`}>
                    per transfer
                  </p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <CheckCircle className={`h-5 w-5 mr-3 ${index === 1 ? 'text-green-200' : 'text-green-500'}`} />
                      <span className={`${index === 1 ? 'text-blue-100' : 'text-gray-700'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full ${
                    index === 1 
                      ? 'bg-white text-blue-600 hover:bg-gray-100' 
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                  }`}
                >
                  Book Now
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-bold mb-6"
          >
            Ready for Your Airport Transfer?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl mb-8 opacity-90"
          >
            Book your premium airport transfer service today and travel in comfort and style.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/cars">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8">
                <Plane className="mr-2 h-5 w-5" />
                Book Transfer
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8">
                Contact Support
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}