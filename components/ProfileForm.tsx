'use client';

import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/lib/auth';
import { firestore } from '@/lib/firebase';

export const PHONE_RE = /^[67][0-9]{7}$/;

/** Crea (si falta) o edita el perfil: nombre completo y celular de Bolivia (8 dígitos). */
export default function ProfileForm({ create, onDone }: { create: boolean; onDone?: () => void }) {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.fullName ?? user?.displayName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(''); setOk(false);
    const n = name.trim();
    if (n.length < 3 || n.length > 60) return setErr('Escribe tu nombre completo (3 a 60 letras).');
    if (!PHONE_RE.test(phone)) return setErr('El celular debe tener 8 dígitos y empezar con 6 o 7.');
    if (!user) return;
    setBusy(true);
    try {
      const ref = doc(firestore(), 'users', user.uid);
      if (create) {
        await setDoc(ref, { fullName: n, email: user.email, phone, role: 'customer', createdAt: serverTimestamp() });
      } else {
        await updateDoc(ref, { fullName: n, phone });
      }
      await refreshProfile();
      setOk(true);
      onDone?.();
    } catch {
      setErr('No pudimos guardar tus datos. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Nombre completo<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label>Celular (Bolivia)
        <input value={phone} inputMode="numeric" maxLength={8} placeholder="7XXXXXXX"
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} autoComplete="tel-national" />
      </label>
      {err && <p className="err">{err}</p>}
      {ok && !create && <p className="okmsg">Datos guardados.</p>}
      <button className="btn" disabled={busy}>{busy ? 'Guardando…' : create ? 'Continuar' : 'Guardar cambios'}</button>
    </form>
  );
}
