// EDITA ESTOS DATOS
export const SITE = {
  name: 'GameTop Bolivia',
  /** Correo de soporte (se muestra en el sitio y en la política de privacidad). */
  email: 'alexvillanuevasoto@gmail.com',
  /** Enlace de descarga (APK o Play Store). Vacío = botón "Próximamente". */
  apkUrl: "https://play.google.com/store/apps/details?id=com.gametopbolivia.app",
};

/** Servidor de pagos y recargas (el mismo que usa la app). */
export const API_URL = 'https://gametop-05fk.onrender.com';

/**
 * Datos públicos de tu app web en Firebase (no son secretos).
 * Consola de Firebase > Configuración del proyecto > Tus apps > Agregar app web (</>) > "firebaseConfig".
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDWEBD9XK5KdHP9d-h3HUQxCq65PVCBRL4',
  authDomain: 'gamerbolivia-8c2d1.firebaseapp.com',
  projectId: 'gamerbolivia-8c2d1',
  appId: '1:831642699292:web:a49d07bde6fd1ecc69c1d9',
};

/**
 * Realtime Database donde guardas las portadas y pósters (el mismo valor de FIREBASE_DATABASE_URL en Render).
 * Se ven en la web las imágenes que cargues desde el panel Admin de la app. Sin barra final.
 */
export const DATABASE_URL = 'https://gamerbolivia-8c2d1-default-rtdb.firebaseio.com';

/** Solo si activaste App Check obligatorio en el servidor (APP_CHECK_REQUIRED=true): clave reCAPTCHA v3. */
export const RECAPTCHA_SITE_KEY = '';

/** Prefijo para imágenes cuando el sitio vive en una subcarpeta (GitHub Pages de proyecto). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
