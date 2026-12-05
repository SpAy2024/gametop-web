'use client';

import Link from 'next/link';
import { GAMES } from '@/lib/catalog';
import { useGameMedia } from '@/lib/media';

export default function ShopGrid() {
  const media = useGameMedia();
  return (
    <div className="shop">
      {GAMES.map((g) => {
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
