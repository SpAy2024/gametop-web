'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import RequireLogin from './RequireLogin';
import { useAuth } from '@/lib/auth';
import { firestore } from '@/lib/firebase';
import { formatBs, orderCode } from '@/lib/catalog';

interface Order {
  id: string; gameName: string; packageDescription: string; playerId: string; zoneId: string;
  priceBs: number; status: string; createdMs: number;
}

const STATUS: Record<string, [string, string]> = {
  PENDING_PAYMENT: ['Pendiente de pago', 'amber'],
  PAYMENT_REVIEW: ['Verificando pago', 'blue'],
  PROCESSING: ['En proceso', 'blue'],
  COMPLETED: ['Completado', 'green'],
  REJECTED: ['Rechazado', 'red'],
};

function List() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(firestore(), 'orders'), where('userId', '==', user.uid));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          gameName: d.get('gameName') ?? '',
          packageDescription: d.get('packageDescription') ?? '',
          playerId: d.get('playerId') ?? '',
          zoneId: d.get('zoneId') ?? '',
          priceBs: d.get('priceBs') ?? 0,
          status: d.get('status') ?? '',
          createdMs: d.get('createdAt')?.toMillis?.() ?? Date.now(),
        }));
        list.sort((a, b) => b.createdMs - a.createdMs);
        setOrders(list);
      },
      () => setFailed(true),
    );
  }, [user]);

  if (failed) return <p className="err center">No pudimos cargar tus pedidos.</p>;
  if (!orders) return <p className="muted center">Cargando…</p>;
  if (orders.length === 0)
    return (<div className="panel center"><h2>Aún no tienes pedidos</h2><p className="muted">Cuando compres una recarga aparecerá aquí.</p><Link className="btn" href="/tienda/">Ver juegos</Link></div>);

  return (
    <>
      <p className="sub">{orders.length} en total</p>
      {orders.map((o) => {
        const [label, color] = STATUS[o.status] ?? [o.status, 'blue'];
        return (
          <div className="panel order" key={o.id}>
            <div className="orow"><span className="muted code">{orderCode(o.id)}</span><span className={`pill ${color}`}>{label}</span></div>
            <b className="og">{o.gameName}</b>
            <div>{o.packageDescription}</div>
            <small className="muted">ID {o.playerId}{o.zoneId ? ` (${o.zoneId})` : ''}</small>
            <div className="orow end"><small className="muted">{new Date(o.createdMs).toLocaleString('es-BO')}</small><b className="green">{formatBs(o.priceBs)}</b></div>
            {o.status === 'PENDING_PAYMENT' && <Link className="btn wide" href={`/pago/?id=${o.id}`}>Pagar con QR</Link>}
          </div>
        );
      })}
    </>
  );
}

export default function OrdersView() {
  return (<><h1 className="ptitle">Mis pedidos</h1><RequireLogin><List /></RequireLogin></>);
}
