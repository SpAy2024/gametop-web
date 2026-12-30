'use client';

import Link from 'next/link';
import { GAMES } from '@/lib/catalog';
import { useGameMedia } from '@/lib/media';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export default function ShopGrid({ query = '' }: { query?: string }) {
  const media = useGameMedia();
  const q = norm(query);
  const games = q ? GAMES.filter((g) => norm(`${g.name} ${g.currency}`).includes(q)) : GAMES;

  if (games.length === 0) {
    return <p className="sub">No encontramos ese juego. Prueba con otro nombre.</p>;
  }

  return (
    <div className="shop">
      {games.map((g) => {
        const m = media[g.id];
        const img = m?.posterUrl ?? m?.coverUrl;
        return (
          <Link key={g.id} href={`/juego/${g.id}/`} className="gcard">
            <div className="gimg" style={{ background: `linear-gradient(135deg, ${g.color}66, ${g.color}14)` }}>
              {img ? <img src={img} alt={g.name} loading="lazy" /> : <span className="gem">{g.emoji}</span>}
              <i className="gtag">{g.currency}</i>
            </div>
            <div className="gbody"><b>{g.name}</b><span>Recargar ›</span></div>
          </Link>
        );
      })}
    </div>
  );
}