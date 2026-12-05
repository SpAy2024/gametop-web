import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BASE } from '@/lib/config';

export const metadata: Metadata = {
  title: 'GameTop Bolivia — Recargas de juegos con QR',
  description:
    'Recarga Free Fire, PUBG Mobile, Mobile Legends y Honor of Kings en bolivianos. Paga con el QR de tu banco.',
  icons: { icon: `${BASE}/favicon.png` },
};

export const viewport: Viewport = { themeColor: '#0A0C11' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
