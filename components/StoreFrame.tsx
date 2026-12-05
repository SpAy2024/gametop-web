'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { BASE } from '@/lib/config';

function Header() {
  const { user, ready } = useAuth();
  const path = usePathname() ?? '';
  const item = (href: string, label: string) => (
    <Link href={href} className={path.startsWith(href.replace(/\/$/, '')) ? 'on' : ''}>{label}</Link>
  );
  return (
    <header className="store-head">
      <div className="wrap inner">
        <Link className="logo" href="/">
          <img src={`${BASE}/img/icono.png`} alt="" width={32} height={32} />
          GameTop
        </Link>
        <nav className="links">
          {item('/tienda/', 'Tienda')}
          {user && item('/pedidos/', 'Pedidos')}
          {ready && (user ? item('/cuenta/', 'Cuenta') : <Link className="btn small" href="/entrar/">Entrar</Link>)}
        </nav>
      </div>
    </header>
  );
}

export default function StoreFrame({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Header />
      <main className="wrap store-main">{children}</main>
    </AuthProvider>
  );
}
