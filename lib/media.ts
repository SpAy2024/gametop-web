'use client';

import { useEffect, useState } from 'react';
import { DATABASE_URL } from './config';

export interface GameMedia { coverUrl: string | null; posterUrl: string | null }

const safe = (v: unknown) => (typeof v === 'string' && v.startsWith('https://') && v.length <= 500 ? v : null);

/** Portadas y pósters que cargas desde el panel Admin (Realtime Database, nodo público gameMedia). */
export function useGameMedia(): Record<string, GameMedia> {
  const [media, setMedia] = useState<Record<string, GameMedia>>({});
  useEffect(() => {
    let alive = true;
    fetch(`${DATABASE_URL}/gameMedia.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Record<string, { coverUrl?: unknown; posterUrl?: unknown }> | null) => {
        if (!alive || !data) return;
        const out: Record<string, GameMedia> = {};
        for (const [id, m] of Object.entries(data)) {
          const cover = safe(m?.coverUrl), poster = safe(m?.posterUrl);
          if (cover || poster) out[id] = { coverUrl: cover, posterUrl: poster };
        }
        setMedia(out);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return media;
}
