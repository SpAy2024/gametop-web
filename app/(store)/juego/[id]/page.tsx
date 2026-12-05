import { notFound } from 'next/navigation';
import GameFlow from '@/components/GameFlow';
import { GAMES, gameById } from '@/lib/catalog';

export const dynamicParams = false;

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export default function JuegoPage({ params }: { params: { id: string } }) {
  const game = gameById(params.id);
  if (!game) notFound();
  return <GameFlow gameId={game.id} />;
}
