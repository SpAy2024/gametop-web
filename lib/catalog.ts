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
  { id: 'arena_breakout', name: 'Arena Breakout', emoji: '🪖', currency: 'Bonds', color: '#84CC16', zone: false },
  { id: 'blood_strike', name: 'Blood Strike', emoji: '🩸', currency: 'Gold', color: '#F43F5E', zone: false },
  { id: 'onmyoji_arena', name: 'Onmyoji Arena', emoji: '🎴', currency: 'Jade', color: '#14B8A6', zone: false },
  { id: 'mobile_legends_adventure', name: 'Mobile Legends: Adventure', emoji: '🗡️', currency: 'M-Cash', color: '#F59E0B', zone: true },
  { id: 'devil_may_cry', name: 'Devil May Cry: Peak of Combat', emoji: '😈', currency: 'Devil Gems', color: '#DC2626', zone: false },
];

const ROWS: Record<string, Array<[number, number]>> = {
  free_fire: [[100, 10], [310, 30], [520, 51], [1060, 94], [2180, 187], [5600, 475]],
  pubg_mobile: [[60, 13], [300, 65], [600, 130], [1500, 325], [3000, 650], [6000, 1299]],
  mobile_legends: [
    [50, 11.5], [78, 18], [150, 34], [156, 35], [234, 51],
    [625, 138], [1860, 416], [3099, 694], [4649, 1046], [7740, 1738],
  ],
  honor_of_kings: [[16, 3], [80, 13], [240, 38], [400, 62], [560, 87], [800, 124], [1200, 186], [2400, 372]],
  arena_breakout: [[60, 12], [310, 60], [630, 119], [1580, 298], [3200, 596], [6500, 1190]],
  blood_strike: [[51, 6], [100, 12], [300, 34], [500, 57], [1000, 114], [2000, 227], [5000, 568]],
  onmyoji_arena: [[60, 14], [300, 69], [680, 138], [1280, 275], [3280, 688], [6480, 1375]],
  mobile_legends_adventure: [[1499, 195], [1999, 254], [2999, 390], [4999, 605], [9999, 1209], [10999, 1321], [32999, 3996], [65999, 7991]],
  devil_may_cry: [[60, 12], [300, 61], [680, 121], [1280, 241], [3280, 601], [6480, 1202]],
};

const BONUS: Record<string, Record<number, number>> = {
  free_fire: { 100: 10, 310: 31, 520: 52, 1060: 106, 2180: 218, 5600: 560 },
  pubg_mobile: { 300: 25, 600: 60, 1500: 300, 3000: 850, 6000: 2100 },
  mobile_legends: { 50: 5, 78: 8, 150: 15, 156: 16, 234: 23, 625: 81, 1860: 335, 3099: 589, 4649: 883, 7740: 1548 },
  honor_of_kings: { 800: 30, 1200: 45, 2400: 108 },
  arena_breakout: { 60: 6, 310: 25, 630: 45, 1580: 110, 3200: 200, 6500: 320 },
  blood_strike: { 100: 5, 300: 20, 500: 40, 1000: 100, 2000: 260, 5000: 800 },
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