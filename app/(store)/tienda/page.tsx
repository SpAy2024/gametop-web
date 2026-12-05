import Link from 'next/link';
import { GAMES } from '@/lib/catalog';

export const metadata = { title: 'Tienda — GameTop Bolivia' };

export default function Tienda() {
  return (
    <>
      <h1 className="ptitle">Elige tu juego</h1>
      <p className="sub">Recarga en segundos con pago QR</p>
      <div className="games">
        {GAMES.map((g) => (
          <Link key={g.id} href={`/juego/${g.id}/`} className="card gamecard">
            <div className="cover" style={{ background: `linear-gradient(135deg, ${g.color}66, ${g.color}14)` }}>
              <span>{g.emoji}</span>
              <i>{g.currency}</i>
            </div>
            <b>{g.name}</b>
            <span className="go">Recargar ›</span>
          </Link>
        ))}
      </div>
    </>
  );
}
