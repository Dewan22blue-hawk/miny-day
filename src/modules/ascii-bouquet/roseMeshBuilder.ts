import * as THREE from 'three';

export interface RoseSpec {
  id: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  bloomStart: number;
}

// 9-rose domed arrangement matching the reference video (Rose 0 = Hero rose at t=0s, Roses 1..8 bloom 3.8s..9.8s)
export const BOUQUET_ROSES: RoseSpec[] = [
  // 0: Central Hero Rose (front-center focal star)
  { id: 0, position: [0.0, 0.96, 0.38], rotation: [0.42, 0.1, 0.0], scale: 0.95, bloomStart: 0.0 },
  // 1: Upper-Left Rose
  { id: 1, position: [-0.56, 1.44, -0.02], rotation: [0.24, 0.8, 0.24], scale: 0.75, bloomStart: 3.8 },
  // 2: Upper-Right Rose
  { id: 2, position: [0.58, 1.42, -0.02], rotation: [0.24, -0.7, -0.24], scale: 0.75, bloomStart: 4.55 },
  // 3: Mid-Left Outer Rose
  { id: 3, position: [-0.92, 0.98, 0.22], rotation: [0.38, 1.4, 0.44], scale: 0.72, bloomStart: 5.3 },
  // 4: Mid-Right Outer Rose
  { id: 4, position: [0.92, 0.96, 0.22], rotation: [0.38, -1.3, -0.44], scale: 0.72, bloomStart: 6.05 },
  // 5: Top Crown Apex Rose
  { id: 5, position: [0.02, 1.66, -0.34], rotation: [0.1, 2.1, 0.0], scale: 0.74, bloomStart: 6.8 },
  // 6: Lower-Left Front Cascade Rose
  { id: 6, position: [-0.52, 0.56, 0.62], rotation: [0.62, 0.5, 0.26], scale: 0.66, bloomStart: 7.55 },
  // 7: Lower-Right Front Cascade Rose
  { id: 7, position: [0.54, 0.56, 0.62], rotation: [0.62, -0.5, -0.26], scale: 0.66, bloomStart: 8.3 },
  // 8: Back Crown Rose (completes 360-degree bouquet dome)
  { id: 8, position: [0.0, 1.18, -0.68], rotation: [-0.34, 2.8, 0.0], scale: 0.72, bloomStart: 9.05 },
];

const GOLDEN_ANGLE = 2.399963229728653;

interface GeometryCollector {
  positions: number[];
  normals: number[];
  uvs: number[];
  extras: number[]; // [whorlNorm, petalSeed]
  indices: number[];
}

function createCollector(): GeometryCollector {
  return { positions: [], normals: [], uvs: [], extras: [], indices: [] };
}

function finalizeGeometry(col: GeometryCollector): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(col.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(col.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(col.uvs, 2));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(col.extras, 2));
  geo.setIndex(col.indices);
  geo.computeVertexNormals();
  return geo;
}

function appendPatchGrid(
  col: GeometryCollector,
  uSegs: number,
  vSegs: number,
  meta0: number,
  meta1: number,
  evalPoint: (u: number, v: number, out: THREE.Vector3) => void,
) {
  const baseVertex = col.positions.length / 3;
  const p = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      evalPoint(u, v, p);
      col.positions.push(p.x, p.y, p.z);
      col.normals.push(0, 1, 0);
      col.uvs.push(u, v);
      col.extras.push(meta0, meta1);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = baseVertex + iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      col.indices.push(a, b, d, a, d, c);
    }
  }
}

/**
 * Builds one multi-layered sculptural 3D Rose BufferGeometry (~32 discrete cupped & curled petals).
 * Each petal carries clean UVs (0..1 across width, 0..1 from base to curled sakura rim)
 * and `aMeta.x = whorlNorm (0..1)` so the GLSL shader renders deep velvet inner cups,
 * crisp curved "iloveyourima" rows, and glowing pale-sakura top rims!
 */
export function buildSculptedRoseGeometry(isMobile: boolean): THREE.BufferGeometry {
  const col = createCollector();
  const uSegs = isMobile ? 10 : 14;
  const vSegs = isMobile ? 8 : 11;

  const whorls = [
    { count: 4, baseR: 0.045, tilt: 0.16, width: 0.28, height: 0.36, cup: 0.14, curl: 0.08, yOff: 0.04 },
    { count: 5, baseR: 0.11, tilt: 0.36, width: 0.44, height: 0.44, cup: 0.18, curl: 0.18, yOff: 0.02 },
    { count: 6, baseR: 0.18, tilt: 0.58, width: 0.58, height: 0.5, cup: 0.2, curl: 0.32, yOff: 0.0 },
    { count: 8, baseR: 0.25, tilt: 0.82, width: 0.72, height: 0.54, cup: 0.2, curl: 0.46, yOff: -0.03 },
    { count: 9, baseR: 0.32, tilt: 1.06, width: 0.82, height: 0.56, cup: 0.18, curl: 0.58, yOff: -0.07 },
  ];

  let petalIndex = 0;
  const rotQ = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);

  whorls.forEach((w, wIdx) => {
    const whorlNorm = wIdx / (whorls.length - 1);

    for (let p = 0; p < w.count; p++) {
      const azimuth = petalIndex * GOLDEN_ANGLE + wIdx * 0.25;
      const seed = (petalIndex % 12) / 12;
      petalIndex++;

      rotQ.setFromAxisAngle(upAxis, azimuth);

      appendPatchGrid(col, uSegs, vSegs, whorlNorm, seed, (u, v, out) => {
        const s = u * 2 - 1; // -1..1 across petal width

        // Rounded heart/teardrop rose petal width envelope
        const widthProfile = Math.pow(Math.sin(Math.min(0.98, 0.08 + v * 0.88) * Math.PI), 0.58);
        const x = s * w.width * 0.5 * widthProfile;

        // Slight ruffled top edge wave on outer whorls
        const rimWave = v > 0.6 ? Math.cos(s * Math.PI * 1.5) * 0.035 * (v - 0.6) * whorlNorm : 0;
        const yRaw = v * w.height + rimWave;

        // Concave cupping across width + characteristic outward reflexed lip curl near top
        const cupZ = -w.cup * (1 - s * s) * Math.sin(v * Math.PI * 0.92);
        const lipProgress = v > 0.58 ? (v - 0.58) / 0.42 : 0;
        const lipCurl = lipProgress * lipProgress * w.curl * 0.36;

        const cosT = Math.cos(w.tilt);
        const sinT = Math.sin(w.tilt);

        const zLocal = w.baseR + yRaw * sinT + cupZ + lipCurl;
        const yLocal = w.yOff + yRaw * cosT - lipCurl * 0.48;

        out.set(x, yLocal, zLocal).applyQuaternion(rotQ);
      });
    }
  });

  return finalizeGeometry(col);
}

/**
 * Builds the dark-emerald leaf collar around the roses + 9 slender gathered stems inside the mesh cone.
 */
export function buildFoliageAndStemsGeometry(isMobile: boolean): THREE.BufferGeometry {
  const col = createCollector();

  // 1. Lush Collar of 26 Pointed Rose Leaves framing the bouquet dome
  const leafCount = 26;
  const uSegs = isMobile ? 5 : 7;
  const vSegs = isMobile ? 7 : 9;
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();

  for (let i = 0; i < leafCount; i++) {
    const ring = i < 16 ? 0 : 1;
    const idxInRing = ring === 0 ? i : i - 16;
    const totalInRing = ring === 0 ? 16 : 10;
    const angle = (idxInRing / totalInRing) * Math.PI * 2 + ring * 0.31;

    const rBase = ring === 0 ? 1.02 : 0.72;
    const yBase = ring === 0 ? 0.62 + Math.sin(i * 1.9) * 0.14 : 1.15 + Math.cos(i * 2.1) * 0.16;
    const basePos = new THREE.Vector3(Math.cos(angle) * rBase, yBase, Math.sin(angle) * rBase * 0.86);

    // Point outward from bouquet center
    const pitch = ring === 0 ? 0.92 : 0.55;
    euler.set(pitch, Math.atan2(basePos.x, basePos.z), (i % 2 === 0 ? 1 : -1) * 0.18, 'YXZ');
    q.setFromEuler(euler);

    const leafLen = ring === 0 ? 0.56 : 0.44;
    const leafWid = ring === 0 ? 0.28 : 0.22;

    appendPatchGrid(col, uSegs, vSegs, 1.0, (i % 12) / 12, (u, v, out) => {
      const s = u * 2 - 1;
      // Pointed serrated leaf profile
      const profile = Math.sin(v * Math.PI) * (1.0 - 0.25 * v);
      const x = s * leafWid * 0.5 * profile;
      const fold = Math.abs(s) * 0.045;
      const droop = -v * v * 0.12;
      out.set(x, fold + droop, v * leafLen).applyQuaternion(q).add(basePos);
    });
  }

  // 2. 9 Slender Stems gathering through the cinched waist (-0.72) down to the handle (-1.72)
  BOUQUET_ROSES.forEach((rose, rIdx) => {
    const start = new THREE.Vector3(rose.position[0] * 0.75, rose.position[1] - 0.22, rose.position[2] * 0.75);
    const mid = new THREE.Vector3(rose.position[0] * 0.12, -0.72, rose.position[2] * 0.12);
    const end = new THREE.Vector3((rIdx - 4) * 0.025, -1.72, ((rIdx % 3) - 1) * 0.025);
    const curve = new THREE.CatmullRomCurve3([start, mid, end]);

    const radialSegs = 5;
    const heightSegs = 14;
    const frames = curve.computeFrenetFrames(heightSegs, false);
    const radius = 0.032;

    appendPatchGrid(col, radialSegs, heightSegs, 0.0, (rIdx % 12) / 12, (u, v, out) => {
      const pt = curve.getPoint(v);
      const idx = Math.min(heightSegs, Math.floor(v * heightSegs));
      const N = frames.normals[idx];
      const B = frames.binormals[idx];
      const theta = u * Math.PI * 2;
      out
        .copy(pt)
        .addScaledVector(N, Math.cos(theta) * radius)
        .addScaledVector(B, Math.sin(theta) * radius);
    });
  });

  return finalizeGeometry(col);
}

/**
 * Builds the sheer pleated sparkling mesh wrapper cone (wide flared top, cinched waist at y=-0.72, pleated bottom skirt).
 */
export function buildWrapperConeGeometry(isMobile: boolean): THREE.BufferGeometry {
  const col = createCollector();
  const uSegs = isMobile ? 56 : 80;
  const vSegs = isMobile ? 28 : 40;

  appendPatchGrid(col, uSegs, vSegs, 0.5, 0.0, (u, v, out) => {
    // v = 0 (bottom handle skirt y=-1.76) -> v = 1 (top flared mesh collar y=+1.02)
    const y = -1.76 + v * 2.78;
    const angle = u * Math.PI * 2;

    // Waist is at v = 0.374 (y = -0.72)
    const waistV = 0.374;
    let baseR: number;
    if (v < waistV) {
      const t = (waistV - v) / waistV; // 0 at waist -> 1 at bottom
      baseR = 0.25 + Math.pow(t, 1.08) * 0.23;
    } else {
      const t = (v - waistV) / (1 - waistV); // 0 at waist -> 1 at top collar
      baseR = 0.25 + Math.pow(t, 1.18) * 1.16;
    }

    // Fine florist mesh pleats + scalloped top edge wave
    const pleatAmp = v < waistV ? 0.025 * ((waistV - v) / waistV) : 0.075 * ((v - waistV) / (1 - waistV));
    const pleat = Math.sin(angle * 11.0 + v * 1.8) * pleatAmp;
    const topWave = v > 0.7 ? Math.cos(angle * 7.0) * 0.09 * ((v - 0.7) / 0.3) : 0;

    const r = baseR + pleat;
    out.set(Math.sin(angle) * r, y + topWave, Math.cos(angle) * r * 0.88);
  });

  return finalizeGeometry(col);
}

/**
 * Builds the 3D sculpted satin ribbon bow at the bouquet waist (y = -0.72, z = +0.25):
 * waist band + plump center knot + left & right satin bow loops + twin flowing ribbon tails.
 */
export function buildSatinBowGeometry(isMobile: boolean): THREE.BufferGeometry {
  const col = createCollector();
  const waistY = -0.72;
  const frontZ = 0.24;

  // 1. Waist ribbon band wrapping around the cinched mesh cone
  appendPatchGrid(col, isMobile ? 28 : 40, 4, 0.2, 0.1, (u, v, out) => {
    const a = u * Math.PI * 2;
    const r = 0.265;
    const y = waistY + (v - 0.5) * 0.13;
    out.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.88);
  });

  // 2. Center Satin Knot pillow
  appendPatchGrid(col, 10, 8, 0.5, 0.25, (u, v, out) => {
    const s = (u - 0.5) * 0.18;
    const t = (v - 0.5) * 0.16;
    const bulge = Math.cos((u - 0.5) * Math.PI) * Math.cos((v - 0.5) * Math.PI) * 0.065;
    out.set(s, waistY + t, frontZ + 0.04 + bulge);
  });

  // 3. Left & Right Plump 3D Satin Bow Loops
  const loopSegsU = isMobile ? 24 : 34;
  const loopSegsV = 6;
  for (const side of [-1, 1]) {
    appendPatchGrid(col, loopSegsU, loopSegsV, 0.8, side > 0 ? 0.3 : 0.7, (u, v, out) => {
      // u: 0 (leaves knot) -> 0.5 (outer tip of loop) -> 1 (returns to knot)
      const theta = u * Math.PI;
      const reach = Math.sin(theta);
      const x = side * (0.05 + reach * 0.56);
      // Teardrop bow loop opening vertically at outer end
      const loopOpen = Math.sin(u * Math.PI * 2) * 0.17 * Math.pow(reach, 0.45);
      const slightUpTilt = reach * 0.06;
      const ribbonWidth = (v - 0.5) * (0.11 + reach * 0.07);
      const zArc = frontZ + 0.03 + Math.sin(theta) * 0.11 - Math.abs(v - 0.5) * 0.03;

      out.set(x, waistY + loopOpen + slightUpTilt + ribbonWidth * 0.45, zArc + ribbonWidth * 0.3);
    });
  }

  // 4. Twin Flowing Satin Ribbon Tails draping gracefully downward
  const tailSegsV = isMobile ? 18 : 26;
  for (const side of [-1, 1]) {
    appendPatchGrid(col, 6, tailSegsV, 1.0, side > 0 ? 0.4 : 0.8, (u, v, out) => {
      const ribbonW = (u - 0.5) * (0.13 + v * 0.04);
      const curveX = side * (0.05 + v * 0.28 + Math.sin(v * Math.PI * 1.2) * 0.04) + ribbonW;
      // V-notch swallowtail cut at the bottom tip (v = 1)
      const notch = v > 0.92 ? -Math.abs(u - 0.5) * 0.08 : 0;
      const y = waistY - 0.04 - v * 1.1 + notch;
      const z = frontZ + 0.05 + Math.sin(v * Math.PI * 1.4) * 0.07 + (1 - v) * 0.02;
      out.set(curveX, y, z);
    });
  }

  return finalizeGeometry(col);
}

/**
 * Builds a single curved 3D detached rose petal for the floating ambient petals around the stage.
 */
export function buildFloatingPetalGeometry(): THREE.BufferGeometry {
  const col = createCollector();
  appendPatchGrid(col, 8, 7, 0.7, 0.0, (u, v, out) => {
    const s = u * 2 - 1;
    const w = Math.pow(Math.sin(Math.min(0.98, 0.08 + v * 0.88) * Math.PI), 0.6);
    const x = s * 0.16 * w;
    const y = (v - 0.5) * 0.3;
    const z = -0.05 * (1 - s * s) * Math.sin(v * Math.PI) + (v > 0.65 ? (v - 0.65) * 0.08 : 0);
    out.set(x, y, z);
  });
  return finalizeGeometry(col);
}
