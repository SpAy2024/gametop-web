'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { authMessage } from '@/lib/auth';
import { firebaseAuth, firestore } from '@/lib/firebase';
import { PHONE_RE } from './ProfileForm';

export default function LoginView() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  function done() {
    let next = '/tienda/';
    try {
      const n = sessionStorage.getItem('gt_next');
      if (n && n.startsWith('/') && !n.startsWith('//')) next = n;
      sessionStorage.removeItem('gt_next');
    } catch {}
    router.replace(next);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(''); setInfo('');
    const mail = email.trim();
    if (mode === 'register') {
      if (name.trim().length < 3) return setErr('Escribe tu nombre completo.');
      if (!PHONE_RE.test(phone)) return setErr('El celular debe tener 8 dígitos y empezar con 6 o 7.');
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(firebaseAuth(), mail, pass);
      } else {
        const cred = await createUserWithEmailAndPassword(firebaseAuth(), mail, pass);
        await setDoc(doc(firestore(), 'users', cred.user.uid), {
          fullName: name.trim(), email: cred.user.email, phone, role: 'customer', createdAt: serverTimestamp(),
        });
      }
      done();
    } catch (e2) {
      setErr(authMessage(e2));
      setBusy(false);
    }
  }

  async function google() {
    setErr(''); setInfo(''); setBusy(true);
    try {
      await signInWithPopup(firebaseAuth(), new GoogleAuthProvider());
      done();
    } catch (e) {
      setErr(authMessage(e));
      setBusy(false);
    }
  }

  async function reset() {
    setErr(''); setInfo('');
    if (!email.trim()) return setErr('Escribe tu correo arriba y vuelve a pulsar.');
    try {
      await sendPasswordResetEmail(firebaseAuth(), email.trim());
      setInfo('Te enviamos un correo para restablecer tu contraseña.');
    } catch (e) {
      setErr(authMessage(e));
    }
  }

  return (
    <div className="authbox">
      <h1 className="ptitle">{mode === 'login' ? 'Entrar' : 'Crear cuenta'}</h1>
      <p className="sub">{mode === 'login' ? 'Inicia sesión para comprar tus recargas.' : 'Crea tu cuenta en un minuto.'}</p>
      <button className="btn ghost wide" onClick={google} disabled={busy}>Continuar con Google</button>
      <p className="muted center small">— o con tu correo —</p>
      <form onSubmit={submit} className="form">
        {mode === 'register' && (
          <>
            <label>Nombre completo<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label>Celular (Bolivia)<input value={phone} inputMode="numeric" maxLength={8} placeholder="7XXXXXXX" onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} /></label>
          </>
        )}
        <label>Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label>Contraseña<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
        {err && <p className="err">{err}</p>}
        {info && <p className="okmsg">{info}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}</button>
      </form>
      {mode === 'login' && <p className="center small"><button className="link" onClick={reset}>Olvidé mi contraseña</button></p>}
      <p className="center small muted">
        {mode === 'login' ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
        <button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); setInfo(''); }}>
          {mode === 'login' ? 'Créala aquí' : 'Inicia sesión'}
        </button>
      </p>
    </div>
  );
}
