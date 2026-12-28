import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Cake, Pause, Play, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  BOUQUET_THEMES,
  BOUQUET_WORD,
  SHARED_BOUQUET_COLORS,
  createGlyphAtlasTexture,
  createRadialAuraTexture,
  type BouquetThemeId,
} from '../ascii-bouquet/glyphAtlas';
import {
  buildFloatingPetalGeometry,
  buildSculptedRoseGeometry,
} from '../ascii-bouquet/roseMeshBuilder';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { useAudioPlayer } from '../../context/AudioContext';

interface SingleRose3DCanvasProps {
  isPlaying: boolean;
  onNextStage: () => void;
}

const ROSE_VERTEX_SHADER = /* glsl */ `
  attribute vec2 aMeta;
  uniform float uUnfurl;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vMeta = aMeta;

    float whorl = aMeta.x;
    float tight = mix(0.32 + 0.25 * (1.0 - whorl), 1.0, uUnfurl);
    vec3 pos = position;
    pos.xz *= tight;
    pos.y *= mix(1.18, 1.0, uUnfurl);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ROSE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uShadow;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uOuter;
  uniform float uCols;
  uniform float uRows;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    vec3 L = normalize(vec3(0.35, 0.85, 0.72));
    float diff = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    float fresnel = pow(1.0 - clamp(abs(dot(N, normalize(vViewDir))), 0.0, 1.0), 2.2);

    float h = vUv.y;
    float whorl = vMeta.x;
    vec3 baseGrad = mix(uShadow, uCore, smoothstep(0.05, 0.62, h));
    baseGrad = mix(baseGrad, uMid, smoothstep(0.55, 0.92, h) * (0.45 + 0.55 * whorl));
    vec3 velvetBacking = baseGrad * (0.28 + 0.34 * diff);

    vec2 grid = vec2(vUv.x * uCols, vUv.y * uRows);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float seedOffset = floor(vMeta.y * uGlyphCount + 0.5);
    float charIdx = mod(cellId.x + cellId.y * 3.0 + seedOffset, uGlyphCount);

    vec2 paddedUv = clamp((cellUv - 0.06) / 0.88, 0.0, 1.0);
    vec2 atlasUv = vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y);
    float glyphAlpha = texture2D(uAtlas, atlasUv).a;
    float inBox = step(0.06, cellUv.x) * step(cellUv.x, 0.94) * step(0.06, cellUv.y) * step(cellUv.y, 0.94);
    glyphAlpha *= inBox;

    vec3 glyphCol = mix(uCore, uMid, smoothstep(0.18, 0.72, h));
    float topRim = smoothstep(0.76, 0.96, h);
    glyphCol = mix(glyphCol, uOuter * 1.28, topRim);
    glyphCol *= (0.72 + 0.42 * diff + 0.25 * fresnel);

    float edgeHighlight = smoothstep(0.93, 1.0, h) * 0.46;
    vec3 finalCol = mix(velvetBacking, glyphCol, glyphAlpha) + uOuter * edgeHighlight;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const SOLID_ASCII_VERTEX = /* glsl */ `
  attribute vec2 aMeta;
  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vMeta = aMeta;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SOLID_ASCII_FRAGMENT = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uDark;
  uniform vec3 uLight;
  uniform vec2 uGrid;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float diff = clamp(dot(N, normalize(vec3(0.3, 0.85, 0.65))) * 0.5 + 0.5, 0.0, 1.0);

    vec2 grid = vUv * uGrid;
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 2.0 + floor(vMeta.y * 12.0), uGlyphCount);
    vec2 paddedUv = clamp((cellUv - 0.05) / 0.9, 0.0, 1.0);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y)).a;

    vec3 base = mix(uDark * 0.34, uDark * 0.62, diff);
    vec3 textCol = mix(uDark, uLight, smoothstep(0.15, 0.85, diff * 0.7 + vUv.y * 0.3)) * 1.1;
    gl_FragColor = vec4(mix(base, textCol, glyphAlpha), 1.0);
  }
`;

function buildSingleStemAndLeavesGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const extras: number[] = [];
  const indices: number[] = [];

  const appendPatch = (
    uSegs: number,
    vSegs: number,
    meta0: number,
    meta1: number,
    fn: (u: number, v: number, out: THREE.Vector3) => void,
  ) => {
    const base = positions.length / 3;
    const p = new THREE.Vector3();
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        fn(u, v, p);
        positions.push(p.x, p.y, p.z);
        normals.push(0, 1, 0);
        uvs.push(u, v);
        extras.push(meta0, meta1);
      }
    }
    const stride = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = base + iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
  };

  // 1. Graceful curved stem
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.48, 0.04),
    new THREE.Vector3(0.05, -0.15, 0.0),
    new THREE.Vector3(-0.04, -0.82, -0.04),
    new THREE.Vector3(0.02, -1.45, -0.02),
  ]);
  const rSegs = 8;
  const hSegs = 22;
  const frames = curve.computeFrenetFrames(hSegs, false);
  appendPatch(rSegs, hSegs, 0, 0.1, (u, v, out) => {
    const pt = curve.getPoint(v);
    const idx = Math.min(hSegs, Math.floor(v * hSegs));
    const N = frames.normals[idx];
    const B = frames.binormals[idx];
    const th = u * Math.PI * 2;
    const rad = 0.045 - v * 0.01;
    out
      .copy(pt)
      .addScaledVector(N, Math.cos(th) * rad)
      .addScaledVector(B, Math.sin(th) * rad);
  });

  // 2. Five Calyx Sepals hugging under the rose head
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    euler.set(1.18, a, 0, 'YXZ');
    q.setFromEuler(euler);
    const basePos = new THREE.Vector3(Math.cos(a) * 0.09, 0.5, Math.sin(a) * 0.09);
    appendPatch(4, 6, 1, s / 5, (u, v, out) => {
      const k = u * 2 - 1;
      const w = Math.sin(v * Math.PI) * (1 - 0.35 * v);
      out.set(k * 0.11 * w, -v * v * 0.1, v * 0.42).applyQuaternion(q).add(basePos);
    });
  }

  // 3. Two lush opposing sculpted rose leaves along the stem
  const leaves = [
    { pos: new THREE.Vector3(0.04, -0.22, 0.0), yaw: Math.PI * 0.5, pitch: 0.72, roll: -0.15, len: 0.78, wid: 0.38 },
    { pos: new THREE.Vector3(-0.03, -0.68, -0.02), yaw: -Math.PI * 0.5, pitch: 0.76, roll: 0.15, len: 0.7, wid: 0.34 },
  ];
  leaves.forEach((lf, i) => {
    euler.set(lf.pitch, lf.yaw, lf.roll, 'YXZ');
    q.setFromEuler(euler);
    appendPatch(7, 9, 1, 0.35 + i * 0.35, (u, v, out) => {
      const k = u * 2 - 1;
      const profile = Math.sin(v * Math.PI) * (1 - 0.22 * v);
      const fold = Math.abs(k) * 0.055;
      const droop = -v * v * 0.16;
      out.set(k * lf.wid * 0.5 * profile, fold + droop, v * lf.len).applyQuaternion(q).add(lf.pos);
    });
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(extras, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function SoloRoseScene({
  themeId,
  isPlaying,
  autoSpin,
  zoomCommand,
  resetKey,
  isMobile,
}: {
  themeId: BouquetThemeId;
  isPlaying: boolean;
  autoSpin: boolean;
  zoomCommand: { seq: number; delta: number };
  resetKey: number;
  isMobile: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const unfurlRef = useRef(0.18);

  const palette = BOUQUET_THEMES[themeId];
  const atlas = useMemo(() => createGlyphAtlasTexture(), []);
  const auraTex = useMemo(() => createRadialAuraTexture(), []);
  const roseGeo = useMemo(() => buildSculptedRoseGeometry(isMobile), [isMobile]);
  const foliageGeo = useMemo(() => buildSingleStemAndLeavesGeometry(), []);
  const petalGeo = useMemo(() => buildFloatingPetalGeometry(), []);

  const petalSpecs = useMemo(
    () =>
      Array.from({ length: isMobile ? 8 : 12 }, (_, i) => {
        const a = (i / (isMobile ? 8 : 12)) * Math.PI * 2;
        return {
          base: [Math.cos(a) * (1.25 + (i % 3) * 0.25), -0.9 + ((i * 0.37) % 2.4), Math.sin(a) * 0.9 - 0.1] as [number, number, number],
          speed: 0.22 + (i % 3) * 0.08,
          phase: i * 0.9,
          scale: 0.58 + (i % 3) * 0.18,
        };
      }),
    [isMobile],
  );

  const roseMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uAtlas: { value: atlas },
          uGlyphCount: { value: BOUQUET_WORD.length },
          uShadow: { value: new THREE.Color(palette.shadow) },
          uCore: { value: new THREE.Color(palette.core) },
          uMid: { value: new THREE.Color(palette.mid) },
          uOuter: { value: new THREE.Color(palette.outer) },
          uCols: { value: 15.0 },
          uRows: { value: 9.0 },
          uUnfurl: { value: 0.18 },
        },
        vertexShader: ROSE_VERTEX_SHADER,
        fragmentShader: ROSE_FRAGMENT_SHADER,
        side: THREE.DoubleSide,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [atlas],
  );

  const foliageMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uAtlas: { value: atlas },
          uGlyphCount: { value: BOUQUET_WORD.length },
          uDark: { value: new THREE.Color(SHARED_BOUQUET_COLORS.stemDark) },
          uLight: { value: new THREE.Color(SHARED_BOUQUET_COLORS.stemLight) },
          uGrid: { value: new THREE.Vector2(10.0, 9.0) },
        },
        vertexShader: SOLID_ASCII_VERTEX,
        fragmentShader: SOLID_ASCII_FRAGMENT,
        side: THREE.DoubleSide,
      }),
    [atlas],
  );

  useEffect(() => {
    roseMat.uniforms.uShadow.value.set(palette.shadow);
    roseMat.uniforms.uCore.value.set(palette.core);
    roseMat.uniforms.uMid.value.set(palette.mid);
    roseMat.uniforms.uOuter.value.set(palette.outer);
  }, [roseMat, palette]);

  useEffect(() => {
    return () => {
      atlas.dispose();
      auraTex.dispose();
      roseGeo.dispose();
      foliageGeo.dispose();
      petalGeo.dispose();
      roseMat.dispose();
      foliageMat.dispose();
    };
  }, [atlas, auraTex, roseGeo, foliageGeo, petalGeo, roseMat, foliageMat]);

  // Programmatic Zoom +/- buttons
  useEffect(() => {
    if (zoomCommand.seq === 0 || !controlsRef.current) return;
    const ctrl = controlsRef.current;
    const cam = ctrl.object;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const currentDist = dir.length();
    const nextDist = THREE.MathUtils.clamp(currentDist + zoomCommand.delta, 1.05, 6.2);
    dir.normalize().multiplyScalar(nextDist);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  }, [zoomCommand]);

  // Reset Camera
  useEffect(() => {
    if (resetKey === 0 || !controlsRef.current) return;
    const ctrl = controlsRef.current;
    ctrl.object.position.set(0.25, 1.05, isMobile ? 3.55 : 3.25);
    ctrl.target.set(0, 0.2, 0);
    ctrl.update();
    unfurlRef.current = 0.2;
  }, [resetKey, isMobile]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (isPlaying) {
      timeRef.current += dt;
      unfurlRef.current = Math.min(1, unfurlRef.current + dt * 0.55);
      roseMat.uniforms.uUnfurl.value = 1 - Math.pow(1 - unfurlRef.current, 2.4);
    }

    if (groupRef.current && autoSpin && isPlaying) {
      groupRef.current.rotation.y += dt * 0.35;
    }

    if (petalsRef.current) {
      const t = timeRef.current;
      petalsRef.current.children.forEach((child, idx) => {
        const s = petalSpecs[idx];
        if (!s) return;
        const y = ((s.base[1] + 1.4 + t * s.speed) % 3.2) - 1.4;
        child.position.set(
          s.base[0] + Math.sin(t * 0.7 + s.phase) * 0.14,
          y,
          s.base[2] + Math.cos(t * 0.55 + s.phase) * 0.12,
        );
        child.rotation.set(t * 0.45 + s.phase, t * 0.55 + s.phase, 0.3);
      });
    }
  });

  return (
    <>
      <mesh position={[0, 0.45, -1.6]}>
        <planeGeometry args={[5.4, 5.4]} />
        <meshBasicMaterial
          map={auraTex}
          color={palette.aura}
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={petalsRef}>
        {petalSpecs.map((s, idx) => (
          <mesh key={idx} geometry={petalGeo} material={roseMat} position={s.base} scale={s.scale} />
        ))}
      </group>

      <group ref={groupRef} position={[0, 0.16, 0]}>
        <group position={[0, 0.52, 0.04]} rotation={[0.42, 0.15, 0]} scale={1.18}>
          <mesh geometry={roseGeo} material={roseMat} />
        </group>
        <mesh geometry={foliageGeo} material={foliageMat} />
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={1.05}
        maxDistance={6.2}
        target={[0, 0.2, 0]}
      />
    </>
  );
}

export default function SingleRose3DCanvas({ isPlaying, onNextStage }: SingleRose3DCanvasProps) {
  const profile = useDeviceProfile();
  const { playSfx } = useAudioPlayer();
  const [themeId, setThemeId] = useState<BouquetThemeId>('crimson');
  const [autoSpin, setAutoSpin] = useState(true);
  const [zoomCommand, setZoomCommand] = useState({ seq: 0, delta: 0 });
  const [resetKey, setResetKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  return (
    <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#050507] select-none">
      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-roseCode-ivory">
          <p className="font-serif text-xl font-bold">Layar 3D sedang memulihkan memori</p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="mt-4 min-h-[44px] rounded-full bg-roseCode px-5 py-2 text-xs font-bold text-obsidian"
          >
            Muat Ulang Mawar 3D
          </button>
        </div>
      ) : (
        <Canvas
          dpr={profile.dpr}
          camera={{ position: [0.25, 1.05, profile.isMobile ? 3.55 : 3.25], fov: profile.isMobile ? 48 : 42 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
          className="h-full w-full touch-none"
        >
          <color attach="background" args={['#050507']} />
          <SoloRoseScene
            themeId={themeId}
            isPlaying={isPlaying}
            autoSpin={autoSpin && !profile.prefersReducedMotion}
            zoomCommand={zoomCommand}
            resetKey={resetKey}
            isMobile={profile.isMobile}
          />
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={0.74} intensity={0.75} radius={0.55} />
          </EffectComposer>
        </Canvas>
      )}

      {/* Top Subtle Label */}
      <div className="pointer-events-none absolute inset-x-0 top-2.5 z-10 px-3 text-center">
        <p className="font-mono text-[11px] sm:text-xs text-roseCode-ivory/85">
          3D Micro-ASCII Rose (&quot;iloveyourima&quot;) · Drag putar 360° · Pinch/Scroll zoom dekat
        </p>
      </div>

      {/* Bottom Stage Overlay Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5">
        {/* Theme Switcher */}
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-obsidian-panel/85 p-1">
          {(['crimson', 'pink', 'pearl'] as BouquetThemeId[]).map((id) => {
            const t = BOUQUET_THEMES[id];
            const active = themeId === id;
            const short = id === 'crimson' ? 'Red' : id === 'pink' ? 'Pink' : 'White';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  playSfx('click');
                  setThemeId(id);
                }}
                aria-pressed={active}
                className={`flex min-h-[38px] min-w-[46px] items-center justify-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                  active ? 'bg-roseCode-ivory text-obsidian' : 'text-roseCode-ivory/80 hover:bg-white/10'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.swatch }} />
                <span>{short}</span>
              </button>
            );
          })}
        </div>

        {/* Zoom + Spin + Reset + Next to Cake */}
        <div className="pointer-events-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomCommand((z) => ({ seq: z.seq + 1, delta: -0.55 }))}
            aria-label="Perbesar mawar 3D"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomCommand((z) => ({ seq: z.seq + 1, delta: 0.55 }))}
            aria-label="Perkecil mawar 3D"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            aria-label={autoSpin ? 'Jeda putar otomatis' : 'Putar otomatis'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
          >
            {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            aria-label="Reset kamera mawar 3D"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('chime');
              onNextStage();
            }}
            className="flex h-10 items-center gap-1.5 rounded-full bg-gold-light px-3.5 text-xs font-bold text-ink shadow-sm active:opacity-85"
          >
            <Cake className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Tiup Kue 22</span>
          </button>
        </div>
      </div>
    </div>
  );
}
