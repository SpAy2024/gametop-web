'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import RequireLogin from './RequireLogin';
import { usePriceOverrides, useAuth } from '@/lib/auth';
import { apiPost } from '@/lib/api';
import { firebaseAuth, firestore } from '@/lib/firebase';
import { useGameMedia } from '@/lib/media';
import { formatBs, gameById, packDescription, packLabel, packsFor, type Pack } from '@/lib/catalog';

type Check = { status: 'idle' | 'checking' | 'valid' | 'invalid' | 'unavailable'; name?: string; message?: string };

export default function GameFlow({ gameId }: { gameId: string }) {
  const game = gameById(gameId)!;
  const router = useRouter();
  const { profile } = useAuth();
  const overrides = usePriceOverrides();
  const media = useGameMedia()[gameId];
  const cover = media?.coverUrl ?? media?.posterUrl ?? null;
  const packs = useMemo(() => packsFor(game, overrides), [game, overrides]);

  const [step, setStep] = useState(1);
  const [pack, setPack] = useState<Pack | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [check, setCheck] = useState<Check>({ status: 'idle' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const idOk = /^\d{5,20}$/.test(playerId);
  const zoneOk = !game.zone || /^\d{1,6}$/.test(zoneId);
  const labels = ['Paquete', 'Tu cuenta', 'Confirmar'];

  async function verify() {
    if (!pack) return;
    setCheck({ status: 'checking' });
    try {
      const r = await apiPost<{ status: string; playerName?: string; message?: string }>('/api/player/validate', {
        packageId: pack.id, playerId, zoneId: game.zone ? zoneId : '',
      });
      if (r.status === 'valid') setCheck({ status: 'valid', name: r.playerName });
      else if (r.status === 'invalid') setCheck({ status: 'invalid', message: r.message });
      else setCheck({ status: 'unavailable' });
    } catch {
      setCheck({ status: 'unavailable' });
    }
  }

  async function createOrder() {
    if (!pack) return;
    setErr(''); setBusy(true);
    try {
      const user = firebaseAuth().currentUser;
      if (!user) throw new Error('login');
      const ref = await addDoc(collection(firestore(), 'orders'), {
        userId: user.uid,
        gameId: game.id,
        gameName: game.name,
        playerId,
        zoneId: game.zone ? zoneId : '',
        packageId: pack.id,
        packageDescription: packDescription(pack),
        priceBs: pack.priceBs,
        status: 'PENDING_PAYMENT',
        deliveryMode: 'MANUAL',
        createdAt: serverTimestamp(),
      });
      router.push(`/pago/?id=${ref.id}`);
    } catch {
      setErr('No pudimos crear el pedido. Revisa tus datos e intenta de nuevo.');
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <div className="phead">
        <Link href="/tienda/" className="back" aria-label="Volver">←</Link>
        <div><h1 className="ptitle">Recargar {game.name}</h1></div>
      </div>
      <div className="steps-bar">{labels.map((_, i) => <i key={i} className={i < step ? 'on' : ''} />)}</div>
      <p className="steplbl">Paso {step} de 3 · {labels[step - 1]}</p>

      {step === 1 && (
        <>
          <div className="gbanner" style={{ background: `linear-gradient(135deg, ${game.color}73, ${game.color}1a)` }}>
            {cover && <img className="gbcover" src={cover} alt="" />}
            <div className="gbshade" />
            <div className="gbtext">{!cover && <span className="gbem">{game.emoji}</span>}<div><b>{game.name}</b><small>Recarga de {game.currency}</small></div></div>
          </div>
          <h2 className="h2s">Elige tu paquete</h2>
          <div className="packs">
            {packs.map((p) => (
              <button key={p.id} className={`pack ${pack?.id === p.id ? 'sel' : ''}`} onClick={() => setPack(p)}>
                <span className="pico" style={{ background: `${game.color}30` }}>💎</span>
                <span className="pm"><b>{p.amount} {p.currency}</b>{p.bonus > 0 && <small>+{p.bonus} de regalo</small>}</span>
                <span className="pp">{formatBs(p.priceBs)}</span>
              </button>
            ))}
          </div>
          <button className="btn wide" disabled={!pack} onClick={() => setStep(2)}>Continuar</button>
        </>
      )}

      {step === 2 && pack && (
        <>
          <div className="panel row2"><div><small className="muted">Paquete seleccionado</small><b>{packLabel(pack)}</b></div><b className="green">{formatBs(pack.priceBs)}</b></div>
          <form className="form" onSubmit={(e) => { e.preventDefault(); if (idOk && zoneOk) { setStep(3); verify(); } }}>
            <label>ID de jugador
              <input value={playerId} inputMode="numeric" maxLength={20} placeholder="Ej. 123456789"
                onChange={(e) => { setPlayerId(e.target.value.replace(/\D/g, '')); setCheck({ status: 'idle' }); }} />
            </label>
            {game.zone && (
              <label>Zone ID
                <input value={zoneId} inputMode="numeric" maxLength={6} placeholder="Ej. 1234"
                  onChange={(e) => { setZoneId(e.target.value.replace(/\D/g, '')); setCheck({ status: 'idle' }); }} />
              </label>
            )}
            <div className="panel note">🔒 Revisa bien tus datos: la recarga se entrega a este ID y no se puede cambiar después. Nunca compartas tu contraseña.</div>
            <div className="btnrow">
              <button type="button" className="btn ghost" onClick={() => setStep(1)}>Atrás</button>
              <button className="btn" disabled={!idOk || !zoneOk}>Continuar</button>
            </div>
          </form>
        </>
      )}

      {step === 3 && pack && (
        <RequireLogin>
          <div className="panel">
            <div className="sum"><span>Juego</span><b>{game.name}</b></div>
            <div className="sum"><span>ID del jugador</span><b>{playerId}{game.zone ? ` (${zoneId})` : ''}</b></div>
            {check.status === 'checking' && <div className="sum"><span>Jugador</span><b>Verificando…</b></div>}
            {check.status === 'valid' && <div className="sum"><span>Jugador</span><b className="green">{check.name ?? 'Verificado'} ✓</b></div>}
            <div className="sum"><span>Producto</span><b>{packLabel(pack)}</b></div>
            <div className="sum"><span>Cliente</span><b>{profile?.fullName}</b></div>
            <hr />
            <div className="sum big"><span>Total a pagar</span><b className="green">{formatBs(pack.priceBs)}</b></div>
          </div>
          {check.status === 'invalid' && <p className="err">{check.message ?? 'No encontramos ese ID de jugador. Revísalo.'}</p>}
          <div className="panel note">⚡ <b>Entrega:</b> recibirás tu recarga en tu cuenta de juego apenas se confirme el pago. Si hay alguna demora, la revisamos y la completamos manualmente.</div>
          {err && <p className="err">{err}</p>}
          <div className="btnrow">
            <button className="btn ghost" onClick={() => setStep(2)}>Atrás</button>
            <button className="btn" disabled={busy || check.status === 'invalid' || check.status === 'checking'} onClick={createOrder}>
              {busy ? 'Creando pedido…' : 'Crear pedido'}
            </button>
          </div>
          <p className="muted small center">Después de crear el pedido podrás pagarlo con QR.</p>
        </RequireLogin>
      )}
    </div>
  );
}
