'use client';

import { useState } from 'react';
import ShopGrid from './ShopGrid';
import styles from './Home.module.css';

/** Buscador de juegos + cuadrícula. */
export default function ShopSearch() {
  const [query, setQuery] = useState('');
  return (
    <>
      <div className={styles.search}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar juego… (Free Fire, PUBG, Mobile Legends)"
          aria-label="Buscar juego"
          autoComplete="off"
        />
      </div>
      <ShopGrid query={query} />
    </>
  );
}