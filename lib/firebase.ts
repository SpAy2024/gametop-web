import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getToken, initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import { FIREBASE_CONFIG, RECAPTCHA_SITE_KEY } from './config';

let appCheck: AppCheck | null = null;

function app(): FirebaseApp {
  if (getApps().length) return getApp();
  const a = initializeApp(FIREBASE_CONFIG);
  if (RECAPTCHA_SITE_KEY && typeof window !== 'undefined') {
    appCheck = initializeAppCheck(a, {
      provider: new ReCaptchaV3Provider(RECAPTCHA_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
  }
  return a;
}

export const firebaseAuth = (): Auth => getAuth(app());
export const firestore = (): Firestore => getFirestore(app());

export async function appCheckToken(): Promise<string | null> {
  app();
  if (!appCheck) return null;
  try {
    return (await getToken(appCheck)).token;
  } catch {
    return null;
  }
}
