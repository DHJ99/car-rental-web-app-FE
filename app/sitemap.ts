import type { MetadataRoute } from 'next';
import { sampleCars } from '@/lib/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://your-domain.com';
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/cars',
    '/about',
    '/contact',
    '/corporate',
    '/airport',
    '/long-term',
  ].map((path) => ({ url: base + path, changeFrequency: 'weekly', priority: 0.7 }));

  const carRoutes: MetadataRoute.Sitemap = sampleCars.map((car) => ({
    url: `${base}/cars/${car.id}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...carRoutes];
}



