/**
 * Fixed neon edge glow around the whole app.
 * Color follows the accent variable, strength follows body[data-neon].
 * It never takes pointer events, so the 3D view stays fully usable.
 */
export default function NeonFrame() {
  return <div className="neon-frame" aria-hidden="true" />;
}
