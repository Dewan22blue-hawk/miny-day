import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  BOUQUET_THEMES,
  BOUQUET_WORD,
  SHARED_BOUQUET_COLORS,
  createGlyphAtlasTexture,
  createMinimalGiftTagTexture,
  createRadialAuraTexture,
  type BouquetThemeId,
} from './glyphAtlas';
import {
  BOUQUET_ROSES,
  buildFloatingPetalGeometry,
  buildFoliageAndStemsGeometry,
  buildSatinBowGeometry,
  buildSculptedRoseGeometry,
  buildWrapperConeGeometry,
  type RoseSpec,
} from './roseMeshBuilder';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';

interface BouquetSceneProps {
  themeId: BouquetThemeId;
  playing: boolean;
  spin360: boolean;
  replayKey: number;
  resetKey: number;
  onTimeUpdate: (seconds: number) => void;
}

// ============================================================================
// 1. ROSE PETAL MICRO-ASCII GLSL SHADER (Solid velvet cup + curved ASCII + sakura rim)
// ============================================================================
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

    // Unfurl from tight rosebud (uUnfurl=0) to full sculpted bloom (uUnfurl=1)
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

    // Rich velvet petal base color (solid depth occlusion so back petals never bleed through)
    float h = vUv.y;
    float whorl = vMeta.x;
    vec3 baseGrad = mix(uShadow, uCore, smoothstep(0.05, 0.62, h));
    baseGrad = mix(baseGrad, uMid, smoothstep(0.55, 0.92, h) * (0.45 + 0.55 * whorl));
    vec3 velvetBacking = baseGrad * (0.28 + 0.34 * diff);

    // Micro-ASCII "iloveyourima" glyph sampling along curved petal UVs
    vec2 grid = vec2(vUv.x * uCols, vUv.y * uRows);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float seedOffset = floor(vMeta.y * uGlyphCount + 0.5);
    float charIdx = mod(cellId.x + cellId.y * 3.0 + seedOffset, uGlyphCount);

    // Slight cell inset so adjacent letters stay crisp
    vec2 paddedUv = clamp((cellUv - 0.06) / 0.88, 0.0, 1.0);
    vec2 atlasUv = vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y);
    float glyphAlpha = texture2D(uAtlas, atlasUv).a;
    // Mask padding border cleanly
    float inBox = step(0.06, cellUv.x) * step(cellUv.x, 0.94) * step(0.06, cellUv.y) * step(cellUv.y, 0.94);
    glyphAlpha *= inBox;

    // Glyph color transitions from rich core -> blush mid -> luminous pale-sakura top rim!
    vec3 glyphCol = mix(uCore, uMid, smoothstep(0.18, 0.72, h));
    float topRim = smoothstep(0.76, 0.96, h);
    glyphCol = mix(glyphCol, uOuter * 1.28, topRim);
    glyphCol *= (0.72 + 0.42 * diff + 0.25 * fresnel);

    // Crisp glowing sakura contour right along the curled upper petal edge
    float edgeHighlight = smoothstep(0.93, 1.0, h) * 0.45;
    vec3 finalCol = mix(velvetBacking, glyphCol, glyphAlpha) + uOuter * edgeHighlight;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// ============================================================================
// 2. FOLIAGE & SATIN RIBBON MICRO-ASCII SHADER
// ============================================================================
const SOLID_ASCII_VERTEX = /* glsl */ `
  attribute vec2 aMeta;
  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vMeta = aMeta;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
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
  uniform float uRevealY;
  uniform float uBrightness;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    if (vWorldPos.y > uRevealY) discard;

    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float diff = clamp(dot(N, normalize(vec3(0.3, 0.85, 0.65))) * 0.5 + 0.5, 0.0, 1.0);

    vec2 grid = vUv * uGrid;
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 2.0 + floor(vMeta.y * 12.0), uGlyphCount);
    vec2 paddedUv = clamp((cellUv - 0.05) / 0.9, 0.0, 1.0);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y)).a;

    vec3 base = mix(uDark * 0.34, uDark * 0.62, diff);
    vec3 textCol = mix(uDark, uLight, smoothstep(0.15, 0.85, diff * 0.7 + vUv.y * 0.3)) * uBrightness;
    vec3 col = mix(base, textCol, glyphAlpha);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================================
// 3. SHEER SPARKLING MESH WRAPPER CONE SHADER
// ============================================================================
const WRAP_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uWrapLo;
  uniform vec3 uWrapHi;
  uniform vec3 uSparkle;
  uniform float uTime;
  uniform float uReveal;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    if (vUv.y > uReveal) discard;

    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float pleatShade = 0.5 + 0.5 * sin(vUv.x * 3.14159265 * 22.0);
    float rim = 1.0 - abs(N.z) * 0.55;

    // Fine sheer ASCII tulle mesh grid
    vec2 grid = vec2(vUv.x * 84.0, vUv.y * 38.0);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 5.0, uGlyphCount);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + cellUv.x) / uGlyphCount, cellUv.y)).a;

    // Warm animated sparkle glints across the mesh wrapper
    float rnd = hash21(cellId);
    float twinkle = step(0.86, rnd) * (0.5 + 0.5 * sin(uTime * 3.2 + rnd * 40.0));

    vec3 baseCol = mix(uWrapLo, uWrapHi, pleatShade * 0.7 + vUv.y * 0.3);
    vec3 col = mix(baseCol, uSparkle * 1.45, twinkle * 0.75);

    // Top & bottom border delicacy
    float topBorder = smoothstep(0.95, 1.0, vUv.y) * 0.35;
    float alpha = clamp(0.11 * rim + glyphAlpha * (0.44 + 0.32 * pleatShade + twinkle * 0.35) + topBorder, 0.0, 0.92);

    gl_FragColor = vec4(col, alpha);
  }
`;

function SingleBloomingRose({
  spec,
  geometry,
  atlas,
  themeId,
  timelineRef,
}: {
  spec: RoseSpec;
  geometry: THREE.BufferGeometry;
  atlas: THREE.CanvasTexture;
  themeId: BouquetThemeId;
  timelineRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const palette = BOUQUET_THEMES[themeId];

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uGlyphCount: { value: BOUQUET_WORD.length },
        uShadow: { value: new THREE.Color(palette.shadow) },
        uCore: { value: new THREE.Color(palette.core) },
        uMid: { value: new THREE.Color(palette.mid) },
        uOuter: { value: new THREE.Color(palette.outer) },
        uCols: { value: 15.0 },
        uRows: { value: 9.0 },
        uUnfurl: { value: spec.id === 0 ? 1.0 : 0.0 },
      },
      vertexShader: ROSE_VERTEX_SHADER,
      fragmentShader: ROSE_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas, spec.id]);

  // Live theme color updates without recreating ShaderMaterial
  useEffect(() => {
    material.uniforms.uShadow.value.set(palette.shadow);
    material.uniforms.uCore.value.set(palette.core);
    material.uniforms.uMid.value.set(palette.mid);
    material.uniforms.uOuter.value.set(palette.outer);
  }, [material, palette]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame(() => {
    const grp = groupRef.current;
    if (!grp) return;
    const t = timelineRef.current;

    if (spec.id === 0) {
      // Hero rose is visible right at 0.0s!
      grp.visible = true;
      const intro = Math.min(1, 0.86 + t * 0.14);
      grp.scale.setScalar(spec.scale * intro);
      material.uniforms.uUnfurl.value = Math.min(1, 0.78 + t * 0.22);
      return;
    }

    const elapsed = t - spec.bloomStart;
    if (elapsed <= 0) {
      grp.visible = false;
      return;
    }

    grp.visible = true;
    const dur = 1.25;
    const p = Math.min(1, elapsed / dur);
    // Gentle spring-out bloom curve
    const easeOutBack = 1 + 1.35 * Math.pow(p - 1, 3) + 0.35 * Math.pow(p - 1, 2);
    const scaleFactor = THREE.MathUtils.clamp(easeOutBack, 0.01, 1.05);
    grp.scale.setScalar(spec.scale * scaleFactor);
    material.uniforms.uUnfurl.value = 1 - Math.pow(1 - p, 2.4);
  });

  return (
    <group ref={groupRef} position={spec.position} rotation={spec.rotation}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

interface FloatingPetalSpec {
  basePos: [number, number, number];
  speed: number;
  phase: number;
  rotSpeed: [number, number, number];
  scale: number;
}

function FloatingAsciiPetals({
  atlas,
  themeId,
  isMobile,
  timelineRef,
}: {
  atlas: THREE.CanvasTexture;
  themeId: BouquetThemeId;
  isMobile: boolean;
  timelineRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const palette = BOUQUET_THEMES[themeId];
  const geometry = useMemo(() => buildFloatingPetalGeometry(), []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  const specs = useMemo<FloatingPetalSpec[]>(() => {
    const count = isMobile ? 14 : 20;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.4;
      const r = 1.55 + (i % 5) * 0.36;
      const y = -1.6 + ((i * 0.43) % 3.8);
      return {
        basePos: [Math.cos(a) * r, y, Math.sin(a) * r * 0.7 - 0.2],
        speed: 0.22 + (i % 4) * 0.08,
        phase: i * 0.85,
        rotSpeed: [0.4 + (i % 3) * 0.25, 0.5 + (i % 2) * 0.3, 0.35],
        scale: 0.65 + (i % 3) * 0.22,
      };
    });
  }, [isMobile]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uGlyphCount: { value: BOUQUET_WORD.length },
        uShadow: { value: new THREE.Color(palette.shadow) },
        uCore: { value: new THREE.Color(palette.core) },
        uMid: { value: new THREE.Color(palette.mid) },
        uOuter: { value: new THREE.Color(palette.outer) },
        uCols: { value: 7.0 },
        uRows: { value: 5.0 },
        uUnfurl: { value: 1.0 },
      },
      vertexShader: ROSE_VERTEX_SHADER,
      fragmentShader: ROSE_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas]);

  useEffect(() => {
    material.uniforms.uShadow.value.set(palette.shadow);
    material.uniforms.uCore.value.set(palette.core);
    material.uniforms.uMid.value.set(palette.mid);
    material.uniforms.uOuter.value.set(palette.outer);
  }, [material, palette]);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  useFrame(() => {
    const grp = groupRef.current;
    if (!grp) return;
    const t = timelineRef.current;
    grp.children.forEach((child, idx) => {
      const s = specs[idx];
      if (!s) return;
      const yCycle = ((s.basePos[1] + 1.9 + t * s.speed) % 4.1) - 1.9;
      child.position.set(
        s.basePos[0] + Math.sin(t * 0.7 + s.phase) * 0.18,
        yCycle,
        s.basePos[2] + Math.cos(t * 0.55 + s.phase) * 0.14,
      );
      child.rotation.set(
        t * s.rotSpeed[0] + s.phase,
        t * s.rotSpeed[1] + s.phase,
        t * s.rotSpeed[2],
      );
    });
  });

  return (
    <group ref={groupRef}>
      {specs.map((s, idx) => (
        <mesh
          key={idx}
          geometry={geometry}
          material={material}
          position={s.basePos}
          scale={s.scale}
        />
      ))}
    </group>
  );
}

function BouquetMasterpiece({
  themeId,
  playing,
  spin360,
  replayKey,
  resetKey,
  isMobile,
  prefersReducedMotion,
  onTimeUpdate,
}: {
  themeId: BouquetThemeId;
  playing: boolean;
  spin360: boolean;
  replayKey: number;
  resetKey: number;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  onTimeUpdate: (seconds: number) => void;
}) {
  const bouquetGroupRef = useRef<THREE.Group>(null);
  const bowGroupRef = useRef<THREE.Group>(null);
  const tagGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const timelineRef = useRef(0);
  const continuousTimeRef = useRef(0);
  const lastReportedRef = useRef(-1);
  const userInteractedRef = useRef(false);

  const palette = BOUQUET_THEMES[themeId];

  const atlas = useMemo(() => createGlyphAtlasTexture(), []);
  const tagTexture = useMemo(() => createMinimalGiftTagTexture('for Rima'), []);
  const auraTexture = useMemo(() => createRadialAuraTexture(), []);

  const roseGeo = useMemo(() => buildSculptedRoseGeometry(isMobile), [isMobile]);
  const foliageGeo = useMemo(() => buildFoliageAndStemsGeometry(isMobile), [isMobile]);
  const wrapperGeo = useMemo(() => buildWrapperConeGeometry(isMobile), [isMobile]);
  const bowGeo = useMemo(() => buildSatinBowGeometry(isMobile), [isMobile]);

  const stringGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, -0.73, 0.31),
      new THREE.Vector3(0.24, -0.84, 0.35),
      new THREE.Vector3(0.41, -0.95, 0.37),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.0055, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      atlas.dispose();
      tagTexture.dispose();
      auraTexture.dispose();
      roseGeo.dispose();
      foliageGeo.dispose();
      wrapperGeo.dispose();
      bowGeo.dispose();
      stringGeo.dispose();
    };
  }, [atlas, tagTexture, auraTexture, roseGeo, foliageGeo, wrapperGeo, bowGeo, stringGeo]);

  // Foliage & Stems Material
  const foliageMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uGlyphCount: { value: BOUQUET_WORD.length },
        uDark: { value: new THREE.Color(SHARED_BOUQUET_COLORS.stemDark) },
        uLight: { value: new THREE.Color(SHARED_BOUQUET_COLORS.stemLight) },
        uGrid: { value: new THREE.Vector2(10.0, 9.0) },
        uRevealY: { value: -2.0 },
        uBrightness: { value: 1.05 },
      },
      vertexShader: SOLID_ASCII_VERTEX,
      fragmentShader: SOLID_ASCII_FRAGMENT,
      side: THREE.DoubleSide,
    });
  }, [atlas]);

  // Satin Ribbon Bow Material
  const bowMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uGlyphCount: { value: BOUQUET_WORD.length },
        uDark: { value: new THREE.Color(SHARED_BOUQUET_COLORS.ribbonShade) },
        uLight: { value: new THREE.Color(SHARED_BOUQUET_COLORS.ribbonCream) },
        uGrid: { value: new THREE.Vector2(26.0, 6.0) },
        uRevealY: { value: 3.0 },
        uBrightness: { value: 1.22 },
      },
      vertexShader: SOLID_ASCII_VERTEX,
      fragmentShader: SOLID_ASCII_FRAGMENT,
      side: THREE.DoubleSide,
    });
  }, [atlas]);

  // Sheer Sparkling Mesh Wrapper Cone Material
  const wrapMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uGlyphCount: { value: BOUQUET_WORD.length },
        uWrapLo: { value: new THREE.Color(palette.wrapLo) },
        uWrapHi: { value: new THREE.Color(palette.wrapHi) },
        uSparkle: { value: new THREE.Color(SHARED_BOUQUET_COLORS.sparkleWarm) },
        uTime: { value: 0 },
        uReveal: { value: 0 },
      },
      vertexShader: SOLID_ASCII_VERTEX,
      fragmentShader: WRAP_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas]);

  useEffect(() => {
    wrapMat.uniforms.uWrapLo.value.set(palette.wrapLo);
    wrapMat.uniforms.uWrapHi.value.set(palette.wrapHi);
  }, [wrapMat, palette]);

  useEffect(() => {
    return () => {
      foliageMat.dispose();
      bowMat.dispose();
      wrapMat.dispose();
    };
  }, [foliageMat, bowMat, wrapMat]);

  // Replay 15-second choreography from macro hero rose (0.0s)
  useEffect(() => {
    timelineRef.current = 0;
    lastReportedRef.current = -1;
    userInteractedRef.current = false;
    onTimeUpdate(0);
  }, [replayKey, onTimeUpdate]);

  // Reset camera to full bouquet portrait framing
  useEffect(() => {
    if (resetKey === 0) return;
    const ctrl = controlsRef.current;
    if (ctrl) {
      userInteractedRef.current = true;
      const fullZ = isMobile ? 5.95 : 5.45;
      ctrl.object.position.set(0, 0.22, fullZ);
      ctrl.target.set(0, 0.08, 0);
      ctrl.update();
    }
  }, [resetKey, isMobile]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    continuousTimeRef.current += dt;

    if (playing) {
      timelineRef.current = Math.min(15.5, timelineRef.current + dt);
    }

    const t = timelineRef.current;
    wrapMat.uniforms.uTime.value = continuousTimeRef.current;

    // 1. Progressive wrapper & foliage materialization (0.45s .. 2.15s)
    const wrapProgress = THREE.MathUtils.clamp((t - 0.4) / 1.7, 0, 1);
    const wrapEase = 1 - Math.pow(1 - wrapProgress, 2.5);
    wrapMat.uniforms.uReveal.value = wrapEase;
    foliageMat.uniforms.uRevealY.value = -1.85 + wrapEase * 3.6;

    // 2. Satin Bow & Hanging "for Rima" Tag emergence (1.3s .. 2.25s)
    const bowProgress = THREE.MathUtils.clamp((t - 1.25) / 0.95, 0, 1);
    const bowEase = 1 - Math.pow(1 - bowProgress, 3);
    if (bowGroupRef.current) {
      bowGroupRef.current.visible = bowProgress > 0.01;
      bowGroupRef.current.scale.setScalar(0.35 + 0.65 * bowEase);
    }
    if (tagGroupRef.current) {
      tagGroupRef.current.visible = bowProgress > 0.15;
      tagGroupRef.current.rotation.z =
        -0.44 + Math.sin(continuousTimeRef.current * 1.3) * 0.035;
    }

    // 3. Automated Macro-to-Full-Bouquet Camera Pullback (0.0s .. 2.35s) unless user took manual orbit control
    const ctrl = controlsRef.current;
    if (ctrl && !userInteractedRef.current) {
      const pull = THREE.MathUtils.clamp(t / 2.35, 0, 1);
      // Smooth quintic easeInOut pullback matching video 00:00 -> 00:02
      const ease = pull < 0.5 ? 4 * pull * pull * pull : 1 - Math.pow(-2 * pull + 2, 3) / 2;

      const startPos = new THREE.Vector3(0.0, 1.28, isMobile ? 2.38 : 2.15);
      const endPos = new THREE.Vector3(0.0, 0.22, isMobile ? 5.95 : 5.45);
      ctrl.object.position.lerpVectors(startPos, endPos, ease);

      const startTarget = new THREE.Vector3(0.0, 0.96, 0.36);
      const endTarget = new THREE.Vector3(0.0, 0.08, 0.0);
      ctrl.target.lerpVectors(startTarget, endTarget, ease);
      ctrl.update();
    }

    // 4. Gentle breathing parallax sway (matching video) OR full 360° spin if toggled
    if (bouquetGroupRef.current && !prefersReducedMotion) {
      if (spin360) {
        bouquetGroupRef.current.rotation.y += dt * 0.55;
      } else {
        const targetSway = Math.sin(continuousTimeRef.current * 0.55) * 0.14;
        bouquetGroupRef.current.rotation.y = THREE.MathUtils.damp(
          bouquetGroupRef.current.rotation.y,
          targetSway,
          4,
          dt,
        );
      }
    }

    // 5. Throttled timeline update (~10Hz) for captions & live code panel scroll
    if (Math.abs(t - lastReportedRef.current) >= 0.1) {
      lastReportedRef.current = t;
      onTimeUpdate(t);
    }
  });

  return (
    <>
      {/* Soft Radial Theme Aura Glow behind the bouquet */}
      <mesh position={[0, 0.45, -1.85]}>
        <planeGeometry args={[6.4, 6.4]} />
        <meshBasicMaterial
          map={auraTexture}
          color={palette.aura}
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating 3D Micro-ASCII Detached Rose Petals */}
      <FloatingAsciiPetals
        atlas={atlas}
        themeId={themeId}
        isMobile={isMobile}
        timelineRef={continuousTimeRef}
      />

      {/* Main Sculpted 3D ASCII Bouquet */}
      <group ref={bouquetGroupRef} position={[0, 0.06, 0]}>
        {/* 9 Sequential Blooming 3D Roses */}
        {BOUQUET_ROSES.map((spec) => (
          <SingleBloomingRose
            key={spec.id}
            spec={spec}
            geometry={roseGeo}
            atlas={atlas}
            themeId={themeId}
            timelineRef={timelineRef}
          />
        ))}

        {/* Dark-Emerald Leaf Collar & Gathered Stems */}
        <mesh geometry={foliageGeo} material={foliageMat} />

        {/* Sheer Pleated Sparkling Mesh Wrapper Cone */}
        <mesh geometry={wrapperGeo} material={wrapMat} renderOrder={2} />

        {/* Satin Ribbon Bow + Twin Tails */}
        <group ref={bowGroupRef}>
          <mesh geometry={bowGeo} material={bowMat} renderOrder={3} />
        </group>

        {/* Minimalist Dark Hanging Gift Tag ("for Rima") */}
        <group ref={tagGroupRef}>
          <mesh geometry={stringGeo}>
            <meshBasicMaterial color="#DFD5D0" />
          </mesh>
          <mesh position={[0.76, -1.11, 0.39]} rotation={[0, -0.08, 0]}>
            <planeGeometry args={[0.84, 0.36]} />
            <meshBasicMaterial map={tagTexture} transparent side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={1.35}
        maxDistance={9.5}
        onStart={() => {
          userInteractedRef.current = true;
        }}
      />
    </>
  );
}

export function BouquetScene({
  themeId,
  playing,
  spin360,
  replayKey,
  resetKey,
  onTimeUpdate,
}: BouquetSceneProps) {
  const profile = useDeviceProfile();
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-obsidian px-6 text-center text-roseCode-ivory">
        <p className="font-serif text-2xl font-bold">Layar 3D sedang memulihkan memori</p>
        <p className="mt-2 max-w-xs text-sm text-roseCode-muted">
          Ketuk tombol di bawah untuk menampilkan kembali buket 3D iloveyourima.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="mt-5 min-h-[44px] rounded-full bg-roseCode px-5 py-2.5 text-sm font-bold text-obsidian"
        >
          Muat Ulang Buket 3D
        </button>
      </div>
    );
  }

  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 1.28, profile.isMobile ? 2.38 : 2.15], fov: profile.isMobile ? 46 : 42 }}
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

      <BouquetMasterpiece
        themeId={themeId}
        playing={playing}
        spin360={spin360}
        replayKey={replayKey}
        resetKey={resetKey}
        isMobile={profile.isMobile}
        prefersReducedMotion={profile.prefersReducedMotion}
        onTimeUpdate={onTimeUpdate}
      />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.76} intensity={0.72} radius={0.55} />
      </EffectComposer>
    </Canvas>
  );
}
