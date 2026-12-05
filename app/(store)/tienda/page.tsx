import ShopGrid from '@/components/ShopGrid';

export const metadata = { title: 'Tienda — GameTop Bolivia' };

export default function Tienda() {
  return (
    <>
      <h1 className="ptitle">Elige tu juego</h1>
      <p className="sub">Recarga en segundos con pago QR</p>
      <ShopGrid />
    </>
  );
}
