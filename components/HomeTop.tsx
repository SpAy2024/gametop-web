'use client';

import Link from 'next/link';
import HeroSlider from './HeroSlider';
import { GAMES } from '@/lib/catalog';
import { useGameMedia } from '@/lib/media';
import styles from './Home.module.css';

const FEATURED = ['free_fire', 'pubg_mobile', 'mobile_legends'];

/** Parte alta del inicio: carrusel grande y, al lado, accesos directos a los juegos más pedidos. */
export default function HomeTop() {
  const media = useGameMedia();
  const featured = FEATURED.map((id) => GAMES.find((g) => g.id === id)).filter(
    (g): g is (typeof GAMES)[number] => Boolean(g)
  );

  return (
    <div className={styles.top}>
      <HeroSlider />
      <aside className={styles.side} aria-label="Juegos más pedidos">
        {featured.map((g) => {
          const m = media[g.id];
          const img = m?.coverUrl ?? m?.posterUrl;
          return (
            <Link key={g.id} href={`/juego/${g.id}/`} className={styles.sideCard}>
              <span className={styles.thumb} style={{ background: `linear-gradient(135deg, ${g.color}66, ${g.color}14)` }}>
                {img ? <img src={img} alt="" loading="lazy" /> : <span aria-hidden="true">{g.emoji}</span>}
              </span>
              <span className={styles.sideText}>
                <b>{g.name}</b>
                <small>Recargar {g.currency}</small>
              </span>
            </Link>
          );
        })}
      </aside>
    </div>
  );
}