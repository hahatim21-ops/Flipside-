import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from '../lib/gsap';
import { ballRef, ballVisible } from '../lib/ballState';
import { Ball } from './Ball';
import { isSoftwareGL } from './softGL';

/** Renders on demand: GSAP's ticker asks for a frame only while the ball is on screen. */
function GsapFrameDriver() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let wasVisible = true;
    const tick = () => {
      const visible = ballVisible(ballRef.current);
      if (visible || wasVisible) invalidate();
      wasVisible = visible;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [invalidate]);
  return null;
}

const nextTask = () => new Promise<void>((r) => setTimeout(r, 0));

type PmremInternals = {
  _renderCube: (target: unknown, lod: number, material: THREE.Material) => void;
  _compileMaterial: (material: THREE.Material) => void;
};

/**
 * three builds the environment's PMREM synchronously the first time a lit material
 * is compiled, and its filter shaders are slow to link on Direct3D. A dry run that
 * records the materials without drawing lets us link those programs asynchronously
 * first; the real PMREM then finds them in the program cache.
 */
async function prewarmPmrem(gl: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const internals = pmrem as unknown as PmremInternals;
  const materials = new Set<THREE.Material>();
  internals._renderCube = (_t, _l, m) => materials.add(m);
  internals._compileMaterial = (m) => materials.add(m);
  const probe = new THREE.DataTexture(new Uint16Array(16 * 8 * 4), 16, 8, THREE.RGBAFormat, THREE.HalfFloatType);
  probe.mapping = THREE.EquirectangularReflectionMapping;
  let target: THREE.WebGLRenderTarget | null = null;
  try {
    target = pmrem.fromEquirectangular(probe);
  } catch {
    /* internals changed: skip the warm-up, the PMREM still builds normally */
  }
  const cubeTarget = new THREE.WebGLCubeRenderTarget(16, { type: THREE.HalfFloatType });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
  const camera = new THREE.PerspectiveCamera(90, 1, 0.1, 10);
  const previous = gl.getRenderTarget();
  const pending: Promise<unknown>[] = [];
  for (const m of materials) {
    box.material = m;
    gl.setRenderTarget(cubeTarget); // same tone-mapping and colour-space branch as the real pass
    pending.push(gl.compileAsync(box, camera).catch(() => undefined));
    gl.setRenderTarget(previous);
  }
  await Promise.all(pending);
  target?.dispose();
  cubeTarget.dispose();
  box.geometry.dispose();
  probe.dispose();
  // The generator's materials stay alive (not disposed) so their programs stay cached.
}

/**
 * Compiles the shaders before the first frame, one mesh per task, so no single
 * compile blocks the page for long (async where KHR_parallel_shader_compile exists).
 */
function Warmup({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let alive = true;
    (async () => {
      if (scene.environment) await prewarmPmrem(gl);
      if (!alive) return;
      const meshes: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshes.push(o);
      });
      for (const m of meshes) {
        await nextTask();
        if (!alive) return;
        await gl.compileAsync(m, camera, scene).catch(() => undefined);
      }
      await nextTask();
      if (alive) onReady();
    })();
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Soft studio built from light panels: used on phones and if the HDR cannot load. */
function StudioPanels() {
  return (
    <Environment resolution={64} environmentIntensity={1.15}>
      <Lightformer form="rect" intensity={2.2} position={[0, 4, 2]} scale={[8, 2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.4} position={[-5, 1, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.1} position={[5, 1, 2]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" intensity={1.6} color="#ffe6c8" position={[2, 2, -5]} scale={3} />
    </Environment>
  );
}

class EnvBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* HDR blocked or offline: the light-panel studio takes over. */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Stage({ lite: liteLayout }: { lite: boolean }) {
  const [soft] = useState(isSoftwareGL);
  const lite = liteLayout || soft;
  const [ready, setReady] = useState(false);
  const onReady = useState(() => () => setReady(true))[0];
  return (
    <Canvas
      className="stage__canvas"
      style={{ pointerEvents: 'none' }}
      frameloop={ready ? 'demand' : 'never'}
      dpr={lite ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.85, 7], fov: 30, near: 0.1, far: 40 }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <GsapFrameDriver />
      <ambientLight intensity={0.22} />
      {/* Key: large, soft, warm-white from upper front-right */}
      <directionalLight position={[3.5, 4.2, 5]} intensity={1.5} color="#fff3e4" />
      {/* Rim: from behind-left to separate the dome from the background */}
      <directionalLight position={[-4.5, 2.6, -4]} intensity={2.4} color="#ffe0bd" />
      <directionalLight position={[0, -3, 2]} intensity={0.25} color="#e3e9d8" />
      {lite ? (
        <>
          <StudioPanels />
          <Warmup onReady={onReady} />
        </>
      ) : (
        <EnvBoundary
          fallback={
            <>
              <StudioPanels />
              <Warmup onReady={onReady} />
            </>
          }
        >
          <Suspense fallback={null}>
            <Environment preset="studio" environmentIntensity={0.75} />
            <Warmup onReady={onReady} />
          </Suspense>
        </EnvBoundary>
      )}
      <Ball lite={lite} soft={soft} />
    </Canvas>
  );
}
