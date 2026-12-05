# GameTop Bolivia — tienda web (Next.js + React)

Sitio estático con tienda: inicio, juegos, paquetes, login (correo y Google), pedidos, pago con QR de Baneco,
cuenta y las páginas legales. Usa el MISMO Firebase y el MISMO servidor que la app Android.

## Antes de subir (3 cosas)
1. **Firebase web app.** Consola de Firebase > Configuración del proyecto > Tus apps > icono web `</>` >
   registra una app web > copia `apiKey` y `appId` a `FIREBASE_CONFIG` en `lib/config.ts`.
2. **Dominio autorizado.** Firebase > Authentication > Configuración > Dominios autorizados > agrega
   `TU-USUARIO.github.io` (o tu dominio). Sin esto el login con Google falla.
3. **Permiso del servidor (CORS).** En Render > Environment agrega `WEB_ORIGINS` = `https://TU-USUARIO.github.io`
   (varios separados por coma) y sube el `server/src/app.ts` nuevo. Sin esto el navegador bloquea los pagos.
Además edita `email` y `apkUrl` en `lib/config.ts`.

Si activaste App Check obligatorio (`APP_CHECK_REQUIRED=true`) la web necesita una clave reCAPTCHA v3
(`RECAPTCHA_SITE_KEY`) y registrar la app web en App Check; si no lo usas, déjalo vacío.

## Probar en tu PC
    npm install
    npm run dev        # http://localhost:3000   (agrega http://localhost:3000 a WEB_ORIGINS para probar pagos)

## Publicar en GitHub Pages
1. Repositorio público, sube todo a `main`. 2. Settings > Pages > Source: GitHub Actions. 3. Cada push publica solo.
URL: https://USUARIO.github.io/NOMBRE-DEL-REPO/

## Publicar en Firebase Hosting
    npm run build
    firebase init hosting     # carpeta pública: out
    firebase deploy --only hosting
