// Mismo catálogo que la app (DemoPackageCatalog.kt). El servidor cobra SIEMPRE su propio precio.
export interface Game {
  id: string;
  name: string;
  emoji: string;
  currency: string;
  color: string;
  zone: boolean;
}

export const GAMES: Game[] = [
  { id: 'free_fire', name: 'Free Fire', emoji: '🔥', currency: 'Diamantes', color: '#EF4444', zone: false },
  { id: 'pubg_mobile', name: 'PUBG Mobile', emoji: '🎯', currency: 'UC', color: '#F9A341', zone: false },
  { id: 'mobile_legends', name: 'Mobile Legends', emoji: '⚔️', currency: 'Diamantes', color: '#8B5CF6', zone: true },
  { id: 'honor_of_kings', name: 'Honor of Kings', emoji: '👑', currency: 'Tokens', color: '#F5B83D', zone: false },
];

const ROWS: Record<string, Array<[number, number]>> = {
  free_fire: [[100, 10], [310, 30], [520, 51], [1060, 94], [2180, 187], [5600, 475]],
  pubg_mobile: [[60, 13], [300, 65], [600, 130], [1500, 325], [3000, 650], [6000, 1299]],
  mobile_legends: [
    [5, 2], [12, 3.5], [17, 5.5], [25, 8], [40, 12], [53, 16], [77, 23], [154, 45],
    [217, 64], [256, 78], [367, 107], [503, 146], [774, 224], [1708, 486], [4003, 1165],
  ],
  honor_of_kings: [[16, 3], [80, 13], [240, 38], [400, 62], [560, 87], [800, 124], [1200, 186], [2400, 372]],
};

const BONUS: Record<string, Record<number, number>> = {
  free_fire: { 100: 10, 310: 31, 520: 52, 1060: 106, 2180: 218, 5600: 560 },
  pubg_mobile: { 300: 25, 600: 60, 1500: 300, 3000: 850, 6000: 2100 },
  mobile_legends: { 17: 2, 25: 3, 40: 4, 53: 6, 77: 8, 154: 16, 217: 23, 256: 40, 367: 41, 503: 65, 774: 101, 1708: 302, 4003: 827 },
  honor_of_kings: { 800: 30, 1200: 45, 2400: 108 },
};

export interface Pack {
  id: string;
  amount: number;
  bonus: number;
  currency: string;
  priceBs: number;
}

export const gameById = (id: string) => GAMES.find((g) => g.id === id);

export function packsFor(game: Game, overrides: Record<string, { priceBs: number; active: boolean }> = {}): Pack[] {
  const out: Pack[] = [];
  (ROWS[game.id] ?? []).forEach(([amount, price], i) => {
    const id = `${game.id}_${i}`;
    const o = overrides[id];
    if (o && !o.active) return;
    out.push({ id, amount, bonus: BONUS[game.id]?.[amount] ?? 0, currency: game.currency, priceBs: o ? o.priceBs : price });
  });
  return out;
}

export const packLabel = (p: Pack) => (p.bonus > 0 ? `${p.amount} + ${p.bonus} ${p.currency}` : `${p.amount} ${p.currency}`);
export const packDescription = (p: Pack) => `${p.amount} ${p.currency}${p.bonus > 0 ? ` (+${p.bonus} de regalo)` : ''}`;
export const formatBs = (n: number) => `Bs ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const orderCode = (id: string) => `GT-${id.slice(0, 8).toUpperCase()}`;
