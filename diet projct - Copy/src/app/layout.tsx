import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartProvider } from '@/lib/store/cartContext';
import { AuthProvider } from '@/lib/store/authContext';

export const metadata: Metadata = {
  title: 'Premium Pre-Created Diet Plans & Digital Blueprints',
  description: 'Evidence-informed nutrition plans designed to help you achieve your fitness goals with practical, affordable and sustainable meals. Instant PDF downloads.',
  keywords: [
    'diet plans',
    'weight loss diet plan',
    'weight gain nutrition',
    'body recomposition diet',
    'ramadan nutrition plan',
    'high protein meal plan',
    'fitness meal guide',
  ],
  authors: [{ name: 'Digital Nutrition Store' }],
  icons: {
    icon: 'data:,',
    shortcut: 'data:,',
    apple: 'data:,',
  },
  openGraph: {
    title: 'Fuel Your Goals | Premium Pre-Created Diet Plans',
    description: 'Science-informed, pre-created nutrition blueprints for fat loss, muscle gain, and athletic performance.',
    url: 'https://vitalforge.fit',
    siteName: 'Digital Nutrition Store',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'Digital Nutrition Plans',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-background text-text-primary antialiased flex flex-col selection:bg-brand selection:text-white">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
