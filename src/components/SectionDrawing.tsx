import { useMemo } from 'react';
import { V3 } from '../lib/vec';

export default function SectionDrawing({ points }: { points: V3[] }) {
  const d = useMemo(() => points.map((p) => `${p[0]},${p[1]}`).join(' '), [points]);
  return <svg viewBox="-5 -5 10 10" className="h-20 w-20"><polygon points={d} fill="rgba(56,189,248,0.18)" stroke="rgba(125,233,255,0.85)" /></svg>;
}
