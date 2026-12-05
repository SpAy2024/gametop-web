import { Suspense } from 'react';
import PaymentView from '@/components/PaymentView';

export const metadata = { title: 'Pagar con QR — GameTop Bolivia' };

export default function PagoPage() {
  return (
    <Suspense fallback={<p className="muted center">Cargando…</p>}>
      <PaymentView />
    </Suspense>
  );
}
