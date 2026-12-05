import Link from 'next/link';
import { BASE, SITE } from '@/lib/config';

const GAMES = [
  { e: '🔥', name: 'Free Fire', cur: 'Diamantes' },
  { e: '🎯', name: 'PUBG Mobile', cur: 'UC' },
  { e: '⚔️', name: 'Mobile Legends', cur: 'Diamantes' },
  { e: '👑', name: 'Honor of Kings', cur: 'Tokens' },
];

const STEPS = [
  { t: 'Elige tu paquete', d: 'Precios claros en Bs.' },
  { t: 'Escribe tu ID', d: 'Nunca pedimos tu contraseña.' },
  { t: 'Paga con QR', d: 'Desde la app de tu banco.' },
  { t: 'Recibe tu recarga', d: 'En tu cuenta de juego.' },
];

const FAQ = [
  {
    q: '¿Cuánto tarda mi recarga?',
    a: 'Normalmente llega apenas se confirma el pago. Si hay alguna demora, revisamos el pedido y lo completamos manualmente.',
  },
  {
    q: '¿Necesito dar la contraseña de mi juego?',
    a: 'No. Solo necesitas tu ID de jugador (y el Zone ID en Mobile Legends).',
  },
  { q: '¿Cómo pago?', a: 'Con el código QR desde la app de tu banco en Bolivia, en bolivianos.' },
];

const img = (n: string) => `${BASE}/img/${n}`;

export default function Home() {
  return (
    <>
      <div className="wrap">
        <nav>
          <a className="logo" href="#">
            <img src={img('icono.png')} alt="" width={36} height={36} />
            GameTop Bolivia
          </a>
          <Link className="btn" href="/tienda/">Comprar ahora</Link>
        </nav>

        <header className="hero">
          <div>
            <span className="tag">RECARGAS EN BOLIVIANOS</span>
            <h1>
              Tus juegos, <em>al instante.</em>
            </h1>
            <p className="lead">
              Elige tu juego, escribe tu ID de jugador y paga con el QR de tu banco. La recarga llega directo a tu
              cuenta.
            </p>
            <div className="cta">
              <Link className="btn" href="/tienda/">Recargar ahora</Link>
              <a className="btn ghost" href="#descargar">Descargar la app</a>
            </div>
          </div>
          <img src={img('02-paquetes.webp')} alt="Pantalla de paquetes de la app" />
        </header>

        <section>
          <h2>Juegos disponibles</h2>
          <p className="sub">Con el bono de regalo ya incluido en cada paquete.</p>
          <div className="games">
            {GAMES.map((g) => (
              <div className="card" key={g.name}>
                <div className="e">{g.e}</div>
                <b>{g.name}</b>
                <span>{g.cur}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="como-funciona">
          <h2>Cómo funciona</h2>
          <p className="sub">Cuatro pasos, sin tarjetas internacionales.</p>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="card" key={s.t}>
                <b>{s.t}</b>
                <span>{s.d}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>La app</h2>
          <p className="sub">Diseñada para pedir en pocos toques.</p>
          <div className="shots">
            <img src={img('01-inicio.webp')} alt="Inicio" loading="lazy" />
            <img src={img('05-qr.webp')} alt="Pago con QR" loading="lazy" />
            <img src={img('06-pedidos.webp')} alt="Mis pedidos" loading="lazy" />
          </div>
        </section>

        <section id="descargar" style={{ textAlign: 'center' }}>
          <h2>Descarga GameTop Bolivia</h2>
          <p className="sub">Disponible para Android.</p>
          {SITE.apkUrl ? (
            <a className="btn" href={SITE.apkUrl}>Descargar para Android</a>
          ) : (
            <span className="btn disabled">Próximamente</span>
          )}
        </section>

        <section className="faq">
          <h2>Preguntas frecuentes</h2>
          <p className="sub" />
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
          <details>
            <summary>¿Puedo eliminar mi cuenta?</summary>
            <p>
              Sí, desde la app (Cuenta → Eliminar mi cuenta) o en la página de{' '}
              <Link href="/eliminar-cuenta/">eliminación de cuenta</Link>.
            </p>
          </details>
        </section>
      </div>

      <footer>
        <div className="wrap">
          <div className="row">
            <Link href="/privacidad/">Política de privacidad</Link>
            <Link href="/eliminar-cuenta/">Eliminar cuenta</Link>
            <a href={`mailto:${SITE.email}`}>Soporte</a>
          </div>
          <p>
            GameTop Bolivia es una tienda independiente y no está afiliada ni respaldada por Garena, Tencent, Moonton
            ni otros editores. Todas las marcas pertenecen a sus dueños.
          </p>
        </div>
      </footer>
    </>
  );
}
