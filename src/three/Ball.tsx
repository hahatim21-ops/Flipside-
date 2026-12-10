import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ballRef, resolveBall } from '../lib/ballState';
import { makeBottomPrint, makeEmbossNormal, makeFlatNormal, makeFoil, makeKnurlNormal, makeTopPrint } from './textures';

const TAU = Math.PI * 2;
const BAND_R = 1.022;
const BAND_H = 0.15;
const FACE_R = 0.93;

function bandGeometries(seg: number, peel: number) {
  const start = TAU * peel;
  const len = Math.max(0.0001, TAU * (1 - peel));
  const body = new THREE.CylinderGeometry(BAND_R, BAND_R, BAND_H, seg, 1, true, start, len);
  const lip = new THREE.CylinderGeometry(BAND_R + 0.012, BAND_R + 0.012, 0.022, seg, 1, true, start, len);
  return { body, lip };
}

/**
 * The Flipside ball. Everything that moves reads ballRef.current in useFrame;
 * GSAP owns those numbers.
 */
type PbrParams = THREE.MeshPhysicalMaterialParameters;
const PHYSICAL_ONLY = ['clearcoat', 'clearcoatRoughness', 'sheen', 'sheenRoughness', 'sheenColor', 'ior', 'specularIntensity'] as const;

/** Physical material on a GPU; the same look minus clearcoat and sheen on software WebGL. */
function pbr(soft: boolean, params: PbrParams): THREE.MeshStandardMaterial {
  if (!soft) return new THREE.MeshPhysicalMaterial(params);
  const p: PbrParams = { ...params };
  for (const k of PHYSICAL_ONLY) delete p[k];
  return new THREE.MeshStandardMaterial(p as THREE.MeshStandardMaterialParameters);
}

export function Ball({ lite, soft = false }: { lite: boolean; soft?: boolean }) {
  const seg = lite ? 56 : 112;
  const invalidate = useThree((s) => s.invalidate);

  const outer = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.Group>(null!);
  const shadowInner = useRef<THREE.Group>(null!);
  const topPivot = useRef<THREE.Group>(null!);
  const botPivot = useRef<THREE.Group>(null!);
  const topSpin = useRef<THREE.Group>(null!);
  const botSpin = useRef<THREE.Group>(null!);
  const bandSpin = useRef<THREE.Group>(null!);
  const topFoil = useRef<THREE.Group>(null!);
  const botFoil = useRef<THREE.Group>(null!);
  const bandBody = useRef<THREE.Mesh>(null!);
  const bandLipTop = useRef<THREE.Mesh>(null!);
  const bandLipBot = useRef<THREE.Mesh>(null!);
  const tab = useRef<THREE.Group>(null!);
  const lastPeel = useRef(0);

  const geo = useMemo(() => {
    const top = new THREE.SphereGeometry(1, seg, seg / 2, 0, TAU, 0, Math.PI / 2);
    const bottom = new THREE.SphereGeometry(1, seg, seg / 2, 0, TAU, Math.PI / 2, Math.PI / 2);
    const rim = new THREE.RingGeometry(FACE_R, 1, seg, 1);
    const face = new THREE.CircleGeometry(FACE_R, seg);
    const liquid = new THREE.CircleGeometry(0.985, seg);
    const foot = new THREE.CylinderGeometry(0.33, 0.35, 0.05, seg, 1);
    const footRing = new THREE.TorusGeometry(0.34, 0.012, 10, seg);
    const tabBody = new THREE.BoxGeometry(0.3, 0.118, 0.03, 4, 2, 1);
    const tabHole = new THREE.TorusGeometry(0.035, 0.012, 8, 24);
    return { top, bottom, rim, face, liquid, foot, footRing, tabBody, tabHole, ...bandGeometries(seg, 0) };
  }, [seg]);

  const mat = useMemo(() => {
    const knurl = makeKnurlNormal();
    const brown = pbr(soft, {
      color: '#FFFFFF',
      map: makeTopPrint(),
      roughness: 0.55,
      clearcoat: 0.2,
      clearcoatRoughness: 0.55,
      sheen: 0.18,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#C8A27C'),
      side: THREE.DoubleSide,
      normalMap: makeFlatNormal(),
      normalScale: new THREE.Vector2(0.9, 0.9),
    });
    const sage = pbr(soft, {
      color: '#8A9A74',
      map: makeBottomPrint(),
      roughness: 0.62,
      clearcoat: 0.15,
      clearcoatRoughness: 0.6,
      sheen: 0.3,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#E3E9D8'),
      side: THREE.DoubleSide,
    });
    const sageDark = pbr(soft, { color: '#4F5D3F', roughness: 0.7, clearcoat: 0.1 });
    const band = pbr(soft, {
      color: '#4F5D3F',
      roughness: 0.48,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
      normalMap: knurl,
      normalScale: new THREE.Vector2(0.6, 0.6),
      side: THREE.DoubleSide,
    });
    const topFoilTex = makeFoil('coffee half', '#3B2418');
    const botFoilTex = makeFoil('flavour half', '#4F5D3F');
    const foilTop = new THREE.MeshStandardMaterial({
      map: topFoilTex.map,
      roughnessMap: topFoilTex.rough,
      metalness: 0.85,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });
    const foilBot = new THREE.MeshStandardMaterial({
      map: botFoilTex.map,
      roughnessMap: botFoilTex.rough,
      metalness: 0.85,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });
    const espresso = pbr(soft, {
      color: '#23130C',
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      ior: 1.4,
      specularIntensity: 1,
    });
    const flavour = pbr(soft, {
      color: '#EBD9A8',
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    return { brown, sage, sageDark, band, foilTop, foilBot, espresso, flavour, knurl };
  }, [soft]);

  // The emboss needs the display font, so it is drawn once fonts are ready.
  useEffect(() => {
    let alive = true;
    document.fonts
      .load('800 92px "Bricolage Grotesque"')
      .catch(() => undefined)
      .finally(() => {
        if (!alive) return;
        mat.brown.normalMap?.dispose();
        mat.brown.normalMap = makeEmbossNormal();
        invalidate();
      });
    return () => {
      alive = false;
    };
  }, [mat, invalidate]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
    },
    [geo, mat],
  );

  useFrame((state) => {
    const b = ballRef.current;
    const r = resolveBall(b);
    const { width: vw, height: vh } = state.viewport;
    const base = Math.min(vw * b.L.wFrac, vh * 0.46) / 2;
    const s = Math.max(0.0001, base * r.scale * (1 - 0.14 * r.open));
    const px = r.x * vw;
    const py = r.y * vh + b.floatY * base;

    outer.current.visible = r.scale > 0.002;
    outer.current.position.set(px, py, 0);
    outer.current.scale.setScalar(s);
    outer.current.rotation.set(0.08 + b.tiltY * 0.32, b.tiltX * 0.5, b.tiltX * -0.06);

    shadow.current.visible = outer.current.visible;
    shadow.current.position.set(px, py, 0);
    shadow.current.scale.setScalar(s);
    shadowInner.current.position.y = -1.02 - r.open * 0.62;

    const o = r.open;
    topPivot.current.position.y = o * 0.78;
    topPivot.current.rotation.set(-o * 0.78, 0, o * 0.14);
    botPivot.current.position.y = -o * 0.5;
    botPivot.current.rotation.set(o * 0.62, 0, -o * 0.08);

    topSpin.current.rotation.y = r.rotY;
    botSpin.current.rotation.y = r.rotY;
    bandSpin.current.rotation.y = r.rotY;

    topFoil.current.rotation.z = r.foil * 2.75;
    botFoil.current.rotation.z = -r.foil * 2.75;
    topFoil.current.visible = r.foil < 0.995;
    botFoil.current.visible = r.foil < 0.995;

    // Twist band: unwinds from the pull tab as `band` goes 0 -> 1.
    const peel = Math.min(1, Math.max(0, r.band));
    if (Math.abs(peel - lastPeel.current) > 0.0015) {
      lastPeel.current = peel;
      const g = bandGeometries(seg, peel);
      bandBody.current.geometry.dispose();
      bandLipTop.current.geometry.dispose();
      bandBody.current.geometry = g.body;
      bandLipTop.current.geometry = g.lip;
      bandLipBot.current.geometry = g.lip;
      mat.knurl.repeat.x = 1 - peel;
    }
    const bandOn = peel < 0.985;
    bandBody.current.visible = bandOn;
    bandLipTop.current.visible = bandOn;
    bandLipBot.current.visible = bandOn;
    const a = TAU * peel;
    tab.current.rotation.y = a;
    tab.current.position.set(Math.sin(a) * peel * 0.25, -peel * 0.4, Math.cos(a) * peel * 0.25);
    tab.current.visible = peel < 0.97;

    mat.sage.color.setRGB(b.bottom.r, b.bottom.g, b.bottom.b, THREE.SRGBColorSpace);
    mat.flavour.color.setRGB(b.liquid.r, b.liquid.g, b.liquid.b, THREE.SRGBColorSpace);
  });

  return (
    <>
      <group ref={shadow}>
        <group ref={shadowInner}>
          <ContactShadows
            opacity={0.5}
            scale={4.2}
            blur={2.6}
            far={1.6}
            resolution={lite ? 256 : 512}
            color="#23130C"
          />
        </group>
      </group>

      <group ref={outer}>
        {/* Top half: coffee concentrate, soft-touch brown */}
        <group ref={topPivot}>
          <group ref={topSpin}>
            <mesh geometry={geo.top} material={mat.brown} />
            <mesh geometry={geo.rim} material={mat.brown} rotation-x={Math.PI / 2} />
            <mesh geometry={geo.liquid} material={mat.espresso} rotation-x={Math.PI / 2} position-y={0.09} />
            <group ref={topFoil} position={[FACE_R, -0.002, 0]}>
              <mesh
                geometry={geo.face}
                material={mat.foilTop}
                rotation-x={Math.PI / 2}
                position={[-FACE_R, 0, 0]}
              />
            </group>
          </group>
        </group>

        {/* Bottom half: flavour shot, matte sage */}
        <group ref={botPivot}>
          <group ref={botSpin}>
            <mesh geometry={geo.bottom} material={mat.sage} />
            <mesh geometry={geo.rim} material={mat.sage} rotation-x={-Math.PI / 2} />
            <mesh geometry={geo.liquid} material={mat.flavour} rotation-x={-Math.PI / 2} position-y={-0.09} />
            <group ref={botFoil} position={[FACE_R, 0.002, 0]}>
              <mesh
                geometry={geo.face}
                material={mat.foilBot}
                rotation-x={-Math.PI / 2}
                rotation-z={Math.PI}
                position={[-FACE_R, 0, 0]}
              />
            </group>
            <mesh geometry={geo.foot} material={mat.sageDark} position-y={-0.975} />
            <mesh geometry={geo.footRing} material={mat.sageDark} rotation-x={Math.PI / 2} position-y={-0.995} />
          </group>
        </group>

        {/* Twist band with pull tab */}
        <group ref={bandSpin}>
          <mesh ref={bandBody} geometry={geo.body} material={mat.band} />
          <mesh ref={bandLipTop} geometry={geo.lip} material={mat.band} position-y={BAND_H / 2} />
          <mesh ref={bandLipBot} geometry={geo.lip} material={mat.band} position-y={-BAND_H / 2} />
          <group ref={tab}>
            <group position={[-0.13, 0, BAND_R + 0.03]} rotation-y={-0.32}>
              <mesh geometry={geo.tabBody} material={mat.band} />
              <mesh geometry={geo.tabHole} material={mat.sageDark} position={[-0.08, 0, 0.016]} />
            </group>
          </group>
        </group>
      </group>
    </>
  );
}
