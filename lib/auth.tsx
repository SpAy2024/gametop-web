'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { firebaseAuth, firestore } from './firebase';

export interface Profile {
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

interface AuthState {
  user: User | null;
  /** undefined = cargando; null = la cuenta aún no tiene perfil (nombre y celular). */
  profile: Profile | null | undefined;
  ready: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthState>({
  user: null, profile: undefined, ready: false, refreshProfile: async () => {}, logout: async () => {},
});
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);

  const load = useCallback(async (u: User | null) => {
    if (!u) return setProfile(undefined);
    try {
      const snap = await getDoc(doc(firestore(), 'users', u.uid));
      setProfile(snap.exists() ? (snap.data() as Profile) : null);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    return onAuthStateChanged(firebaseAuth(), async (u) => {
      setUser(u);
      await load(u);
      setReady(true);
    });
  }, [load]);

  const refreshProfile = useCallback(() => load(firebaseAuth().currentUser), [load]);
  const logout = useCallback(() => signOut(firebaseAuth()), []);

  return <Ctx.Provider value={{ user, profile, ready, refreshProfile, logout }}>{children}</Ctx.Provider>;
}

/** Observa los precios publicados por el administrador (colección catalog). Errores = sin cambios. */
export function usePriceOverrides(): Record<string, { priceBs: number; active: boolean }> {
  const [map, setMap] = useState<Record<string, { priceBs: number; active: boolean }>>({});
  useEffect(() => {
    return onSnapshot(
      collection(firestore(), 'catalog'),
      (snap) => {
        const m: Record<string, { priceBs: number; active: boolean }> = {};
        snap.forEach((d) => {
          const price = d.get('priceBs');
          if (typeof price === 'number' && price > 0) m[d.id] = { priceBs: price, active: d.get('active') !== false };
        });
        setMap(m);
      },
      () => setMap({}),
    );
  }, []);
  return map;
}

export function authMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email': return 'El correo no es válido.';
    case 'auth/missing-password': return 'Escribe tu contraseña.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Correo o contraseña incorrectos.';
    case 'auth/email-already-in-use': return 'Ese correo ya tiene una cuenta. Inicia sesión.';
    case 'auth/weak-password': return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests': return 'Demasiados intentos. Espera unos minutos.';
    case 'auth/network-request-failed': return 'Sin conexión. Revisa tu internet.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request': return '';
    case 'auth/unauthorized-domain': return 'Este sitio aún no está autorizado en Firebase (Authentication > Configuración > Dominios autorizados).';
    default: return 'No pudimos completar la acción. Intenta de nuevo.';
  }
}
