'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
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

  const [view, setView] = useState<'select' | 'confirm'>('select');
  const [pack, setPack] = useState<Pack | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [check, setCheck] = useState<Check>({ status: 'idle' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const idOk = /^\d{5,20}$/.test(playerId);
  const zoneOk = !game.zone || /^\d{1,6}$/.test(zoneId);
  const dataOk = idOk && zoneOk;
  const ready = !!pack && dataOk;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [view]);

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

  function buy() {
    if (!ready) return;
    setErr('');
    setView('confirm');
    verify();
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

  const barHint = !pack ? 'Elige un paquete' : !dataOk ? 'Completa tu ID de jugador' : packLabel(pack);

  return (
    <div className="gf">
      {cover && <div className="gf-bg" style={{ backgroundImage: `url(${cover})` }} aria-hidden="true" />}

      <div className="gf-grid">
        {/* Columna izquierda: el juego */}
        <aside className="gf-side">
          <div className="gf-cover" style={{ background: `linear-gradient(135deg, ${game.color}99, ${game.color}1a)` }}>
            {cover ? <img src={cover} alt="" /> : <span className="gf-emoji">{game.emoji}</span>}
            <div className="gf-shade" />
            <Link href="/tienda/" className="gf-chip left" aria-label="Volver a la tienda">← Volver</Link>
            <span className="gf-chip right">⚡ Pago con QR</span>
            <h1 className="gf-title">{game.name}</h1>
          </div>
          <p className="gf-desc">
            Recarga {game.currency} de {game.name} de forma simple, en bolivianos y con pago por QR desde la app de tu banco.
          </p>
          <div className="gf-tags">
            <span>Precios en Bs</span>
            <span>Sin contraseña</span>
            <span>Pago seguro</span>
          </div>
        </aside>

        {/* Columna derecha: pasos */}
        <div className="gf-main">
          {view === 'select' && (
            <>
              <section className="gf-panel">
                <header className="gf-ph"><span className="gf-n">1</span><h2>Datos de tu cuenta</h2></header>
                <div className="gf-pb">
                  <div className={`gf-fields ${game.zone ? 'two' : ''}`}>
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
                  </div>
                  <p className={`gf-hint ${dataOk ? 'ok' : ''}`}>
                    {dataOk ? '✓ Datos completos' : game.zone ? 'Ingresa tu ID y tu Zone ID' : 'Ingresa tu ID de jugador'}
                  </p>
                  <p className="gf-note">🔒 Revisa bien tus datos: la recarga se entrega a este ID y no se puede cambiar después. Nunca compartas tu contraseña.</p>
                </div>
              </section>

              <section className="gf-panel">
                <header className="gf-ph"><span className="gf-n">2</span><h2>Elige tu paquete</h2></header>
                <div className="gf-pb">
                  <div className="gf-packs">
                    {packs.map((p) => (
                      <button key={p.id} type="button" className={`gf-tile ${pack?.id === p.id ? 'sel' : ''}`} onClick={() => setPack(p)}>
                        <b>{p.amount}</b>
                        <span className="cur">{p.currency}</span>
                        {p.bonus > 0 && <em>+{p.bonus} de regalo</em>}
                        <strong>{formatBs(p.priceBs)}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <div className="gf-bar">
                <div className="info">
                  <small>{pack ? 'Tu pedido' : 'Total'}</small>
                  <b>{barHint}</b>
                </div>
                {pack && <span className="tot">{formatBs(pack.priceBs)}</span>}
                <button className="btn" disabled={!ready} onClick={buy}>Comprar ahora</button>
              </div>
              <p className="gf-secure">🔒 Compra segura · Pagas con QR desde la app de tu banco</p>
            </>
          )}

          {view === 'confirm' && pack && (
            <RequireLogin>
              <section className="gf-panel">
                <header className="gf-ph"><span className="gf-n">3</span><h2>Confirma tu pedido</h2></header>
                <div className="gf-pb">
                  <div className="sum"><span>Juego</span><b>{game.name}</b></div>
                  <div className="sum"><span>ID del jugador</span><b>{playerId}{game.zone ? ` (${zoneId})` : ''}</b></div>
                  {check.status === 'checking' && <div className="sum"><span>Jugador</span><b>Verificando…</b></div>}
                  {check.status === 'valid' && <div className="sum"><span>Jugador</span><b className="green">{check.name ?? 'Verificado'} ✓</b></div>}
                  <div className="sum"><span>Producto</span><b>{packLabel(pack)}</b></div>
                  <div className="sum"><span>Cliente</span><b>{profile?.fullName}</b></div>
                  <hr />
                  <div className="sum big"><span>Total a pagar</span><b className="green">{formatBs(pack.priceBs)}</b></div>
                </div>
              </section>
              {check.status === 'invalid' && <p className="err">{check.message ?? 'No encontramos ese ID de jugador. Revísalo.'}</p>}
              <div className="panel note">⚡ <b>Entrega:</b> recibirás tu recarga en tu cuenta de juego apenas se confirme el pago. Si hay alguna demora, la revisamos y la completamos manualmente.</div>
              {err && <p className="err">{err}</p>}
              <div className="btnrow">
                <button className="btn ghost" onClick={() => setView('select')}>Atrás</button>
                <button className="btn" disabled={busy || check.status === 'invalid' || check.status === 'checking'} onClick={createOrder}>
                  {busy ? 'Creando pedido…' : 'Crear pedido'}
                </button>
              </div>
              <p className="muted small center">Después de crear el pedido podrás pagarlo con QR.</p>
            </RequireLogin>
          )}
        </div>
      </div>
    </div>
  );
}