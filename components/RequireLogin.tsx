'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import ProfileForm from './ProfileForm';

/** Protege una pantalla: pide iniciar sesión y completar el perfil (nombre y celular) si falta. */
export default function RequireLogin({ children }: { children: ReactNode }) {
  const { user, profile, ready } = useAuth();
  if (!ready || (user && profile === undefined)) return <p className="muted center">Cargando…</p>;
  if (!user) {
    return (
      <div className="panel center">
        <h2>Inicia sesión para continuar</h2>
        <p className="muted">Necesitas una cuenta para comprar y ver tus pedidos.</p>
        <Link className="btn" href="/entrar/" onClick={() => { try { sessionStorage.setItem('gt_next', location.pathname + location.search); } catch {} }}>Entrar o crear cuenta</Link>
      </div>
    );
  }
  if (profile === null) {
    return (
      <div className="panel">
        <h2>Completa tu perfil</h2>
        <p className="muted">Necesitamos tu nombre y celular para atender tus pedidos.</p>
        <ProfileForm create />
      </div>
    );
  }
  return <>{children}</>;
}
