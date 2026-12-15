import { SOLID_SPECS } from '../lib/solids';

export default function Glyph({ kind }: { kind: string }) {
  const spec = SOLID_SPECS.find((s) => s.kind === kind);
  return <span aria-hidden>{spec?.glyph ?? '◆'}</span>;
}
