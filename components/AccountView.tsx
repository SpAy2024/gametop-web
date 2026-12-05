'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { signOut } from 'firebase/auth';
import RequireLogin from './RequireLogin';
import ProfileForm from './ProfileForm';
import { useAuth } from '@/lib/auth';
import { apiPost } from '@/lib/api';
import { firebaseAuth } from '@/lib/firebase';

function Account() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function remove() {
    setBusy(true); setErr('');
    try {
      await apiPost('/api/account/delete', { confirm: true });
      await signOut(firebaseAuth()).catch(() => {});
      router.replace('/');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'No pudimos eliminar la cuenta.');
      setBusy(false);
    }
  }

  return (
    <>
      <div className="panel"><small className="muted">Correo</small><div><b>{user?.email}</b></div></div>
      <h2 className="h2s">Tus datos</h2>
      <ProfileForm create={false} />
      <button className="btn ghost wide" style={{ marginTop: 16 }} onClick={async () => { await logout(); router.replace('/'); }}>Cerrar sesión</button>

      <h2 className="h2s danger">Eliminar mi cuenta</h2>
      <div className="panel">
        <p className="muted small">Se borran tus datos personales. Los pedidos pagados que aún se están entregando deben completarse primero. Esta acción no se puede deshacer.</p>
        <label className="check"><input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} /> Entiendo y quiero eliminar mi cuenta</label>
        {err && <p className="err">{err}</p>}
        <button className="btn danger" disabled={!confirm || busy} onClick={remove}>{busy ? 'Eliminando…' : 'Eliminar mi cuenta'}</button>
      </div>
    </>
  );
}

export default function AccountView() {
  return (<><h1 className="ptitle">Mi cuenta</h1><RequireLogin><Account /></RequireLogin></>);
}
