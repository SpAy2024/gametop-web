import type { Metadata } from 'next';
import { PRIVACIDAD_HTML } from '@/lib/legal';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Política de privacidad — GameTop Bolivia' };

export default function Privacidad() {
  const html = PRIVACIDAD_HTML.replaceAll('{{CORREO}}', SITE.email);
  return <main className="legal" dangerouslySetInnerHTML={{ __html: html }} />;
}
