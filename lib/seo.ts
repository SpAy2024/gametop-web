import { BASE } from '@/lib/config';

/**
 * Dirección pública de la web. Si algún día usas un dominio propio (p. ej. https://gametopbolivia.com),
 * cambia SOLO ORIGIN (y deja NEXT_PUBLIC_BASE_PATH vacío): título, imagen al compartir, sitemap y datos
 * estructurados se ajustan solos.
 */
export const ORIGIN = 'https://spay2024.github.io';
export const SITE_URL = `${ORIGIN}${BASE}`; // sin barra final

export const SEO_TITLE = 'GameTop Bolivia — Recargas de juegos en Bolivia con QR';
export const SEO_DESCRIPTION =
  'Recarga Free Fire, PUBG Mobile, Mobile Legends, Honor of Kings y más en bolivianos. Elige tu paquete, paga con el QR de tu banco y recibe la recarga en tu cuenta.';
export const OG_IMAGE = `${SITE_URL}/img/og-image.png`;