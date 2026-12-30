'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SITE } from '@/lib/config';
import { useGameMedia } from '@/lib/media';
import styles from './HeroSlider.module.css';

type Tone = 'green' | 'violet' | 'amber' | 'blue';

interface Slide {
  tag: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  external?: boolean;
  tone: Tone;
  emoji: string;
}

const SLIDES: Slide[] = [
  {
    tag: 'RECARGAS EN BOLIVIANOS',
    title: 'Tus juegos, al instante.',
    text: 'Elige tu juego, escribe tu ID de jugador y paga con el QR de tu banco. La recarga llega directo a tu cuenta.',
    cta: 'Recargar ahora',
    href: '/tienda/',
    tone: 'green',
    emoji: '🎯',
  },
  {
    tag: 'PAGA CON QR',
    title: 'Recarga en bolivianos, sin tarjeta',
    text: 'Elige tu paquete y paga desde la app de tu banco. Sin tarjetas internacionales.',
    cta: 'Ver juegos',
    href: '/tienda/',
    tone: 'green',
    emoji: '📲',
  },
  {
    tag: 'NUEVOS JUEGOS',
    title: 'Arena Breakout, Blood Strike y más',
    text: 'Sumamos juegos nuevos seguido. Mira todo el catálogo con precios claros.',
    cta: 'Ir a la tienda',
    href: '/tienda/',
    tone: 'violet',
    emoji: '🎮',
  },
  {
    tag: 'SEGURO',
    title: 'Nunca pedimos tu contraseña',
    text: 'Solo necesitas tu ID de jugador. Tu cuenta siempre queda en tus manos.',
    cta: 'Cómo funciona',
    href: '#como-funciona',
    tone: 'amber',
    emoji: '🔒',
  },
];

const AUTOPLAY_MS = 5000;

export default function HeroSlider() {
  const slides: Slide[] = SITE.apkUrl
    ? [
        ...SLIDES,
        {
          tag: 'APP PARA ANDROID',
          title: 'Descarga GameTop Bolivia',
          text: 'Pide en pocos toques y sigue tus pedidos desde Google Play.',
          cta: 'Descargar',
          href: SITE.apkUrl,
          external: true,
          tone: 'blue',
          emoji: '📱',
        },
      ]
    : SLIDES;

  // Imágenes cargadas en Admin → Juegos ("Slider del inicio · imagen N" = banner_N). Sin imagen, se ve el banner de texto.
  const media = useGameMedia();
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (n: number) => {
      const el = trackRef.current;
      if (!el) return;
      const next = (n + slides.length) % slides.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    },
    [slides.length]
  );

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Avance automático (se detiene al pasar el mouse, tocar o enfocar, y si la persona prefiere menos movimiento).
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, index, goTo]);

  return (
    <div
      className={styles.slider}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Novedades de GameTop Bolivia"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => window.setTimeout(() => setPaused(false), 4000)}
    >
      <div className={styles.track} ref={trackRef} onScroll={onScroll}>
        {slides.map((s, i) => {
          const m = media[`banner_${i + 1}`];
          const image = m?.coverUrl ?? m?.posterUrl ?? null;
          const group = {
            role: 'group',
            'aria-roledescription': 'diapositiva',
            'aria-label': `${i + 1} de ${slides.length}`,
          } as const;

          if (image) {
            const pic = <img src={image} alt={s.title} loading={i === 0 ? 'eager' : 'lazy'} />;
            return (
              <div key={s.title} className={`${styles.slide} ${styles.imageSlide}`} {...group}>
                {s.external ? (
                  <a className={styles.imageLink} href={s.href}>{pic}</a>
                ) : (
                  <Link className={styles.imageLink} href={s.href}>{pic}</Link>
                )}
              </div>
            );
          }

          return (
            <div key={s.title} className={`${styles.slide} ${styles[s.tone]}`} {...group}>
              <div className={styles.copy}>
                <span className={styles.tag}>{s.tag}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.external ? (
                  <a className="btn" href={s.href}>{s.cta}</a>
                ) : (
                  <Link className="btn" href={s.href}>{s.cta}</Link>
                )}
              </div>
              <div className={styles.emoji} aria-hidden="true">{s.emoji}</div>
            </div>
          );
        })}
      </div>

      <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-label="Anterior" onClick={() => goTo(index - 1)}>
        ‹
      </button>
      <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Siguiente" onClick={() => goTo(index + 1)}>
        ›
      </button>

      <div className={styles.dots}>
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={`${styles.dot} ${i === index ? styles.active : ''}`}
            aria-label={`Ir a la diapositiva ${i + 1}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}