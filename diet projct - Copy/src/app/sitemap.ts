import { MetadataRoute } from 'next';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/data/mockData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://vitalforge.fit';

  const staticPages = [
    '',
    '/plans',
    '/cart',
    '/checkout',
    '/login',
    '/register',
    '/how-it-works',
    '/contact',
    '/disclaimer',
    '/terms',
    '/privacy',
    '/refund-policy',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const categoryPages = INITIAL_CATEGORIES.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const productPages = INITIAL_PRODUCTS.map((prod) => ({
    url: `${baseUrl}/plans/${prod.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.95,
  }));

  return [...staticPages, ...categoryPages, ...productPages];
}

