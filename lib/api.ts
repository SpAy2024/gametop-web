import { API_URL } from './config';
import { appCheckToken, firebaseAuth } from './firebase';

export class ApiError extends Error {}

/** POST autenticado al servidor de GameTop (igual que hace la app Android). */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const user = firebaseAuth().currentUser;
  if (!user) throw new ApiError('Inicia sesión para continuar.');

  const send = async (force: boolean) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await user.getIdToken(force)}`,
    };
    const ac = await appCheckToken();
    if (ac) headers['X-Firebase-AppCheck'] = ac;
    return fetch(`${API_URL}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  };

  let res: Response;
  try {
    res = await send(false);
    if (res.status === 401) res = await send(true); // token vencido
  } catch {
    throw new ApiError('Sin conexión con el servidor. Intenta de nuevo en un momento.');
  }
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } } & Record<string, unknown>;
  if (!res.ok) throw new ApiError(json.error?.message ?? 'Ocurrió un error. Intenta nuevamente.');
  return json as T;
}
