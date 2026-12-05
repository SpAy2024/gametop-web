import type { Metadata } from 'next';
import { ELIMINAR_HTML } from '@/lib/legal';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Eliminar cuenta — GameTop Bolivia' };

export default function EliminarCuenta() {
  const html = ELIMINAR_HTML.replaceAll('{{CORREO}}', SITE.email);
  return <main className="legal" dangerouslySetInnerHTML={{ __html: html }} />;
}
