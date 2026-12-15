import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ThemeMode } from './Graph2D';
import { getQuality } from '../../lib/perf';

export interface SceneObject {
  id: string;
  kind: 'surface' | 'parametric' | 'curve3d' | 'polar' | 'implicit';
  color: string;
  visible: boolean;
  wireframe: boolean;
  geometry?: THREE.BufferGeometry | null;
  segments?: [number, number, number][][];
  moving?: [number, number, number] | null;
}

function Axes({ theme }: { theme: ThemeMode }) {
  const label = theme === 'dark' ? '#c3d4e8' : '#334155';
  const yColor = theme === 'dark' ? '#7dd3fc' : '#0284c7';
  return (
    <group>
      <Line points={[[-6, 0, 0], [6, 0, 0]]} color="#f87171" lineWidth={1.5} />
      <Line points={[[0, 0, -6], [0, 0, 6]]} color="#a78bfa" lineWidth={1.5} />
      <Line points={[[0, -6, 0], [0, 6, 0]]} color={yColor} lineWidth={1.5} />
      <Html position={[6.3, 0, 0]} center>
        <span style={{ color: '#f87171', fontSize: 11, fontWeight: 600 }}>x</span>
      </Html>
      <Html position={[0, 6.3, 0]} center>
        <span style={{ color: yColor, fontSize: 11, fontWeight: 600 }}>z</span>
      </Html>
      <Html position={[0, 0, 6.3]} center>
        <span style={{ color: '#a78bfa', fontSize: 11, fontWeight: 600 }}>y</span>
      </Html>
      <Html position={[0, 0, 0]} center>
        <span style={{ color: label, fontSize: 10, opacity: 0.7 }}>0</span>
      </Html>
    </group>
  );
}

function CameraReset({ resetKey }: { resetKey: number }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(10, 8, 12);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [resetKey, camera]);
  return null;
}

/** In demand mode R3F only renders after invalidate(). Redraw when the scene data changes. */
function FrameGate({ objects, marker, theme, resetKey }: { objects: SceneObject[]; marker: [number, number, number] | null; theme: ThemeMode; resetKey: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [objects, marker, theme, resetKey, invalidate]);
  return null;
}

function SceneBody({
  objects,
  marker,
  theme,
  autoRotate,
  resetKey
}: {
  objects: SceneObject[];
  marker: [number, number, number] | null;
  theme: ThemeMode;
  autoRotate: boolean;
  resetKey: number;
}) {
  const dark = theme === 'dark';
  const quality = getQuality();
  const lowTier = quality.tier === 'low';
  const gridMain = dark ? 'rgba(148,187,233,0.20)' : 'rgba(15,23,42,0.18)';
  const gridSub = dark ? 'rgba(148,187,233,0.08)' : 'rgba(15,23,42,0.07)';

  return (
    <>
      <CameraReset resetKey={resetKey} />
      <FrameGate objects={objects} marker={marker} theme={theme} resetKey={resetKey} />
      <ambientLight intensity={dark ? 1.15 : 1.3} />
      <directionalLight position={[6, 9, 7]} intensity={dark ? 1.5 : 1.9} />
      <directionalLight position={[-7, -5, -6]} intensity={0.4} color="#a78bfa" />
      <gridHelper args={[12, lowTier ? 8 : 12, gridMain, gridSub]} position={[0, -0.001, 0]} />
      <Axes theme={theme} />

      {objects.map((o) => {
        if (!o.visible) return null;
        return (
          <group key={o.id}>
            {o.geometry ? (
              <mesh geometry={o.geometry}>
                <meshLambertMaterial
                  color={o.color}
                  wireframe={o.wireframe}
                  side={THREE.DoubleSide}
                  emissive={o.color}
                  emissiveIntensity={dark ? 0.1 : 0.03}
                />
              </mesh>
            ) : null}
            {o.segments?.map((seg, i) =>
              seg.length > 1 ? <Line key={`${o.id}-s${i}`} points={seg} color={o.color} lineWidth={2.2} /> : null
            )}
            {o.moving ? (
              <mesh position={o.moving}>
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshBasicMaterial color={o.color} />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {marker ? (
        <mesh position={marker}>
          <sphereGeometry args={[0.1, 18, 18]} />
          <meshBasicMaterial color="#f472b6" />
        </mesh>
      ) : null}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.09}
        autoRotate={autoRotate}
        autoRotateSpeed={0.85}
        minDistance={1.2}
        maxDistance={60}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function Graph3D({
  objects,
  marker = null,
  theme,
  autoRotate,
  resetKey,
  busy = false
}: {
  objects: SceneObject[];
  marker?: [number, number, number] | null;
  theme: ThemeMode;
  autoRotate: boolean;
  resetKey: number;
  busy?: boolean;
}) {
  const bg = theme === 'dark' ? '#060a12' : '#f7fafc';
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const quality = getQuality();

  useEffect(() => {
    if (glRef.current) glRef.current.setClearColor(bg, 1);
  }, [bg]);

  // The snow layer checks this flag and slows down while the 3D scene is open.
  useEffect(() => {
    document.body.dataset.desmos3d = '1';
    return () => {
      delete document.body.dataset.desmos3d;
    };
  }, []);

  return (
    <div className="relative h-full w-full" style={{ touchAction: 'none' }}>
      <Canvas
        dpr={quality.software ? [0.55, 0.7] : [1, 2]}
        frameloop={autoRotate ? 'always' : 'demand'}
        camera={{ position: [10, 8, 12], fov: 45, near: 0.05, far: 400 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          gl.setClearColor(bg, 1);
        }}
      >
        <color attach="background" args={[bg]} />
        <SceneBody objects={objects} marker={marker} theme={theme} autoRotate={autoRotate} resetKey={resetKey} />
      </Canvas>
      {busy ? (
        <div className="pointer-events-none absolute right-2 top-2 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[10.5px] text-cyan-200 backdrop-blur">
          <span className="h-2 w-2 animate-spin rounded-full border border-cyan-300/30 border-t-cyan-300" />
          Hisoblanmoqda…
        </div>
      ) : null}
    </div>
  );
}
