import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BASE } from '@/lib/config';
import { OG_IMAGE, SEO_DESCRIPTION, SEO_TITLE, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  applicationName: 'GameTop Bolivia',
  keywords: [
    'recargas de juegos Bolivia',
    'recargar Free Fire Bolivia',
    'diamantes Free Fire Bolivia',
    'UC PUBG Mobile Bolivia',
    'diamantes Mobile Legends Bolivia',
    'recargas con QR Bolivia',
    'GameTop Bolivia',
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'es_BO',
    siteName: 'GameTop Bolivia',
    url: `${SITE_URL}/`,
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'GameTop Bolivia — recargas de juegos en Bolivia' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [OG_IMAGE],
  },
  icons: { icon: `${BASE}/favicon.png` },
};

export const viewport: Viewport = { themeColor: '#0A0C11' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-BO">
      <body>{children}</body>
    </html>
  );
}