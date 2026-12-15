import { ReactNode } from 'react';

export default function NeonFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`neon-frame ${className}`}>{children}</div>;
}
