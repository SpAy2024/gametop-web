'use client';

import Link from 'next/link';
import { GAMES } from '@/lib/catalog';
import { useGameMedia } from '@/lib/media';
import styles from './Home.module.css';

const POPULAR = ['free_fire', 'pubg_mobile', 'mobile_legends', 'honor_of_kings', 'arena_breakout', 'blood_strike'];

/** Fila horizontal de juegos populares (se desliza con el dedo). */
export default function PopularRow() {
  const media = useGameMedia();
  const games = POPULAR.map((id) => GAMES.find((g) => g.id === id)).filter(
    (g): g is (typeof GAMES)[number] => Boolean(g)
  );

  return (
    <div className={styles.row}>
      {games.map((g) => {
        const m = media[g.id];
        const img = m?.coverUrl ?? m?.posterUrl;
        return (
          <Link key={g.id} href={`/juego/${g.id}/`} className={styles.tile}>
            <span className={styles.tileImg} style={{ background: `linear-gradient(135deg, ${g.color}66, ${g.color}14)` }}>
              {img ? <img src={img} alt={g.name} loading="lazy" /> : <span aria-hidden="true">{g.emoji}</span>}
            </span>
            <b>{g.name}</b>
            <small>{g.currency}</small>
          </Link>
        );
      })}
    </div>
  );
}