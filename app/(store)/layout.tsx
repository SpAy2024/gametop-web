import type { ReactNode } from 'react';
import StoreFrame from '@/components/StoreFrame';

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <StoreFrame>{children}</StoreFrame>;
}
