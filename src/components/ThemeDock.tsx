import { ReactNode } from 'react';

export default function ThemeDock({ children }: { children: ReactNode }) {
  return <div className="theme-dock">{children}</div>;
}
