'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import RequireLogin from './RequireLogin';
import { apiPost } from '@/lib/api';
import { firestore } from '@/lib/firebase';
import { formatBs, orderCode } from '@/lib/catalog';

interface OrderLite { id: string; gameName: string; packageDescription: string; priceBs: number; status: string; playerId: string }
interface Qr { qrImage: string; expiresAtMs: number; amount: number; orderCode: string }
type Phase = 'loading' | 'qr' | 'paid' | 'expired' | 'error' | 'notpending';

const img = (b64: string) => (b64.startsWith('data:') ? b64 : `data:image/png;base64,${b64}`);

function Inner({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderLite | null>(null);
  const [qr, setQr] = useState<Qr | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [msg, setMsg] = useState('');
  const [left, setLeft] = useState(0);
  const alive = useRef(true);

  const requestQr = useCallback(async () => {
    setPhase('loading'); setMsg('');
    try {
      const r = await apiPost<Qr>('/api/payments/qr', { orderId });
      if (!alive.current) return;
      setQr(r); setPhase('qr');
    } catch (e) {
      if (!alive.current) return;
      setMsg(e instanceof Error ? e.message : 'No pudimos generar el QR.'); setPhase('error');
    }
  }, [orderId]);

  useEffect(() => {
    alive.current = true;
    (async () => {
      try {
        const snap = await getDoc(doc(firestore(), 'orders', orderId));
        if (!snap.exists()) { setMsg('No encontramos este pedido.'); return setPhase('error'); }
        const o = { id: snap.id, ...(snap.data() as Omit<OrderLite, 'id'>) };
        setOrder(o);
        if (o.status !== 'PENDING_PAYMENT') return setPhase('notpending');
        await requestQr();
      } catch {
        setMsg('No pudimos cargar el pedido.'); setPhase('error');
      }
    })();
    return () => { alive.current = false; };
  }, [orderId, requestQr]);

  // Consulta el estado del pago cada 5 s mientras el QR esté vigente.
  useEffect(() => {
    if (phase !== 'qr') return;
    const t = setInterval(async () => {
      try {
        const r = await apiPost<{ status: string }>('/api/payments/status', { orderId });
        if (!alive.current) return;
        if (r.status === 'PAID') setPhase('paid');
        else if (r.status === 'EXPIRED') setPhase('expired');
      } catch { /* se reintenta en el siguiente ciclo */ }
    }, 5000);
    return () => clearInterval(t);
  }, [phase, orderId]);

  useEffect(() => {
    if (phase !== 'qr' || !qr) return;
    const tick = () => {
      const ms = qr.expiresAtMs - Date.now();
      setLeft(Math.max(0, Math.floor(ms / 1000)));
      if (ms <= 0) setPhase('expired');
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [phase, qr]);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <>
      <div className="phead"><Link href="/pedidos/" className="back" aria-label="Volver">←</Link>
        <div><h1 className="ptitle">Pagar con QR</h1><small className="muted">Pedido {orderCode(orderId)}</small></div></div>

      {phase === 'loading' && <p className="muted center">Generando tu QR…</p>}
      {phase === 'error' && (<div className="panel center"><p className="err">{msg}</p><button className="btn" onClick={requestQr}>Reintentar</button></div>)}
      {phase === 'notpending' && (<div className="panel center"><h2>Este pedido ya no está pendiente</h2><Link className="btn" href="/pedidos/">Ver mis pedidos</Link></div>)}
      {phase === 'paid' && (<div className="panel center"><div className="bigok">✓</div><h2>¡Pago confirmado!</h2>
        <p className="muted">Estamos enviando tu recarga a tu cuenta de juego. Puedes seguir el estado en tus pedidos.</p>
        <Link className="btn" href="/pedidos/">Ver mis pedidos</Link></div>)}
      {phase === 'expired' && (<div className="panel center"><h2>El QR venció</h2><p className="muted">Si ya pagaste, espera un momento: se confirma solo. Si no, genera uno nuevo.</p>
        <button className="btn" onClick={requestQr}>Generar nuevo QR</button></div>)}

      {phase === 'qr' && qr && (
        <>
          <div className="panel center">
            <small className="muted">{order?.gameName} · {order?.packageDescription}</small>
            <div className="amount">{formatBs(qr.amount)}</div>
          </div>
          <div className="qrbox"><img src={img(qr.qrImage)} alt={`Código QR para pagar ${formatBs(qr.amount)}`} /></div>
          <p className="center timer">Vence en {mm}:{ss}</p>
          <div className="panel note">
            <b>Cómo pagar</b><br />1. Abre la app de tu banco.<br />2. Elige pagar con QR y escanea este código (desde otro dispositivo) o descarga la imagen y súbela desde tu app.<br />3. Confirma el monto. Esta pantalla se actualiza sola al recibir el pago.
          </div>
          <a className="btn ghost wide" download={`GameTop-${qr.orderCode || 'QR'}.png`} href={img(qr.qrImage)}>Guardar QR como imagen</a>
        </>
      )}
    </>
  );
}

export default function PaymentView() {
  const id = useSearchParams().get('id') ?? '';
  return <RequireLogin>{/^[A-Za-z0-9]{10,40}$/.test(id) ? <Inner orderId={id} /> : <p className="err center">Pedido no válido.</p>}</RequireLogin>;
}
