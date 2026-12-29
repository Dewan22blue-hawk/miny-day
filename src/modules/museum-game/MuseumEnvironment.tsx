import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createKeepsakePlaceholder } from '../../data/memories';
import type { MuseumExhibitPlacement } from './museumLayout';

function createMarbleFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE6DA';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#E6D9C7';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillRect(256, 256, 256, 256);

    ctx.strokeStyle = 'rgba(138, 98, 27, 0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 256, 256);
    ctx.strokeRect(256, 0, 256, 256);
    ctx.strokeRect(0, 256, 256, 256);
    ctx.strokeRect(256, 256, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignTexture(title: string, subtitle: string, bg = '#241F1C'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#E8C574';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 988, 220);

    ctx.fillStyle = '#E8C574';
    ctx.font = '700 84px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 512, 110);

    ctx.fillStyle = '#FAF6F0';
    ctx.font = '500 32px sans-serif';
    ctx.fillText(subtitle, 512, 188);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWingLabelTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#9E1B24';
    ctx.fillRect(0, 0, 768, 96);
    ctx.strokeStyle = '#E8C574';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 756, 84);

    ctx.fillStyle = '#FAF6F0';
    ctx.font = '700 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 384, 50);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function FramedExhibit({
  placement,
  isNearby,
  onSelect,
}: {
  placement: MuseumExhibitPlacement;
  isNearby: boolean;
  onSelect: (placement: MuseumExhibitPlacement) => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [planeSize, setPlaneSize] = useState<[number, number]>([1.52, 1.82]);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    const applyTexture = (tex: THREE.Texture) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;

      // Preserve natural photo aspect ratio inside the museum matting (no stretching!)
      const img = tex.image as { width?: number; height?: number } | undefined;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        const maxW = placement.isEasel ? 1.5 : 1.56;
        const maxH = placement.isEasel ? 1.82 : 1.88;
        if (aspect > maxW / maxH) {
          setPlaneSize([maxW, maxW / aspect]);
        } else {
          setPlaneSize([maxH * aspect, maxH]);
        }
      }
      setTexture(tex);
    };

    const loadFallback = () => {
      const placeholderUrl = createKeepsakePlaceholder(placement.memory);
      loader.load(placeholderUrl, applyTexture);
    };

    loader.load(encodeURI(placement.memory.photoUrl), applyTexture, undefined, loadFallback);

    return () => {
      active = false;
    };
  }, [placement.memory, placement.isEasel]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return (
    <group
      position={placement.position}
      rotation={[0, placement.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(placement);
      }}
    >
      {/* Brass Outer Frame */}
      <mesh>
        <boxGeometry args={[1.95, 2.25, 0.12]} />
        <meshStandardMaterial
          color={isNearby ? '#E8C574' : '#C99A45'}
          roughness={0.35}
          metalness={0.55}
          emissive={isNearby ? '#C99A45' : '#000000'}
          emissiveIntensity={isNearby ? 0.35 : 0}
        />
      </mesh>

      {/* Cream Matting */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[1.76, 2.06, 0.04]} />
        <meshStandardMaterial color="#FAF6F0" roughness={0.85} />
      </mesh>

      {/* Aspect-Fit Photo Canvas */}
      <mesh position={[0, 0, 0.08]} scale={[planeSize[0], planeSize[1], 1]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          key={texture ? texture.uuid : 'loading'}
          map={texture ?? undefined}
          color={texture ? '#ffffff' : '#EFE4D4'}
          roughness={texture ? 0.48 : 0.8}
        />
      </mesh>

      {/* Overhead Gallery Sconce Light Bar (wall frames only) */}
      {!placement.isEasel && (
        <>
          <mesh position={[0, 1.38, 0.24]}>
            <boxGeometry args={[1.15, 0.06, 0.12]} />
            <meshStandardMaterial color="#2B2625" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.34, 0.24]}>
            <boxGeometry args={[1.0, 0.03, 0.06]} />
            <meshStandardMaterial color="#FFF3D6" emissive="#FFE3A3" emissiveIntensity={1.2} />
          </mesh>
        </>
      )}

      {/* Small Brass Placard */}
      <mesh position={[0, -1.32, 0.04]}>
        <boxGeometry args={[0.72, 0.18, 0.03]} />
        <meshStandardMaterial color="#C99A45" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

function AtriumEaselStand({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Solid wood base plinth */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[2.12, 0.7, 0.56]} />
        <meshStandardMaterial color="#3A312E" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[2.18, 0.06, 0.62]} />
        <meshStandardMaterial color="#C99A45" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Display Panel Wall backing */}
      <mesh position={[0, 1.82, 0]}>
        <boxGeometry args={[2.06, 2.42, 0.34]} />
        <meshStandardMaterial color="#F6F1EA" roughness={0.85} />
      </mesh>
    </group>
  );
}

function CenterCelebrationPedestal({
  candlesLit,
  cakeSliced,
  nearCake,
  onOpenCakeModal,
}: {
  candlesLit: boolean;
  cakeSliced: boolean;
  nearCake: boolean;
  onOpenCakeModal: () => void;
}) {
  const flame1Ref = useRef<THREE.Mesh>(null);
  const flame2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (flame1Ref.current) {
      flame1Ref.current.scale.y = 1 + Math.sin(t * 9) * 0.14;
    }
    if (flame2Ref.current) {
      flame2Ref.current.scale.y = 1 + Math.cos(t * 11) * 0.14;
    }
  });

  return (
    <group position={[0, 0, -0.5]}>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.25, 1.38, 1.04, 32]} />
        <meshStandardMaterial color="#FAF6F0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.06, 32]} />
        <meshStandardMaterial color="#C99A45" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Proximity Gold Halo */}
      {nearCake && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[1.42, 1.56, 36]} />
          <meshBasicMaterial color="#E8C574" transparent opacity={0.85} />
        </mesh>
      )}

      {/* Procedural 3D Birthday Cake "22" */}
      <group
        position={[-0.38, 1.09, 0.05]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenCakeModal();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.42, 0.44, 0.36, 24]} />
          <meshStandardMaterial color="#FAF6F0" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <cylinderGeometry args={[0.43, 0.43, 0.05, 24]} />
          <meshStandardMaterial color="#9E1B24" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.28, 0.3, 0.24, 24]} />
          <meshStandardMaterial color="#F7E4C8" roughness={0.55} />
        </mesh>
        <mesh position={[-0.08, 0.72, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
          <meshStandardMaterial color="#9E1B24" />
        </mesh>
        <mesh position={[0.08, 0.72, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
          <meshStandardMaterial color="#9E1B24" />
        </mesh>
        {candlesLit && (
          <>
            <mesh ref={flame1Ref} position={[-0.08, 0.87, 0]}>
              <coneGeometry args={[0.035, 0.09, 8]} />
              <meshStandardMaterial color="#FFD56B" emissive="#FFAE2B" emissiveIntensity={1.6} />
            </mesh>
            <mesh ref={flame2Ref} position={[0.08, 0.87, 0]}>
              <coneGeometry args={[0.035, 0.09, 8]} />
              <meshStandardMaterial color="#FFD56B" emissive="#FFAE2B" emissiveIntensity={1.6} />
            </mesh>
          </>
        )}
        {cakeSliced && (
          <group position={[0.56, 0.06, 0.22]} rotation={[0, -0.4, 0]}>
            <mesh position={[0, 0.01, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.02, 16]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.1, 0.11, 0.16, 3]} />
              <meshStandardMaterial color="#FAF6F0" roughness={0.6} />
            </mesh>
          </group>
        )}
      </group>

      {/* Procedural 3D Graduation Cap (Toga S.Kep.) */}
      <group position={[0.45, 1.15, -0.05]} rotation={[0.08, -0.35, -0.1]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.2, 20]} />
          <meshStandardMaterial color="#241F1C" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.62, 0.045, 0.62]} />
          <meshStandardMaterial color="#1B1715" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color="#E8C574" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.26, 0.08, 0.18]}>
          <cylinderGeometry args={[0.014, 0.025, 0.34, 8]} />
          <meshStandardMaterial color="#E8C574" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.36, 0.26, 0.7, 16]} />
        <meshStandardMaterial color="#C89E7A" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.05, 16]} />
        <meshStandardMaterial color="#4A382B" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <dodecahedronGeometry args={[0.46, 0]} />
        <meshStandardMaterial color="#3E6B4F" roughness={0.75} />
      </mesh>
      <mesh position={[0.18, 1.48, 0.1]}>
        <dodecahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#4E8361" roughness={0.75} />
      </mesh>
    </group>
  );
}

function OakBench({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.85, 0.1, 2.6]} />
        <meshStandardMaterial color="#B5895C" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.24, -1.0]}>
        <boxGeometry args={[0.7, 0.48, 0.14]} />
        <meshStandardMaterial color="#2B2625" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.24, 1.0]}>
        <boxGeometry args={[0.7, 0.48, 0.14]} />
        <meshStandardMaterial color="#2B2625" roughness={0.4} metalness={0.4} />
      </mesh>
    </group>
  );
}

export function MuseumEnvironment({
  exhibits,
  nearbyExhibitId,
  nearCake,
  candlesLit,
  cakeSliced,
  onSelectExhibit,
  onOpenCakeModal,
}: {
  exhibits: MuseumExhibitPlacement[];
  nearbyExhibitId: string | null;
  nearCake: boolean;
  candlesLit: boolean;
  cakeSliced: boolean;
  onSelectExhibit: (placement: MuseumExhibitPlacement) => void;
  onOpenCakeModal: () => void;
}) {
  const floorTexture = useMemo(() => createMarbleFloorTexture(), []);
  const northSign = useMemo(
    () => createSignTexture('DEMANY', 'Museum Galeri Denny & Rima  /  06 Januari'),
    [],
  );
  const southSign = useMemo(
    () => createSignTexture('DENNY & RIMA', 'Album Kenangan Kita Berdua', '#9E1B24'),
    [],
  );
  const westLabel = useMemo(() => createWingLabelTexture('SAYAP 22ND BIRTHDAY'), []);
  const eastLabel = useMemo(() => createWingLabelTexture('SAYAP ANNIVERSARY 06 JAN'), []);

  useEffect(() => {
    return () => {
      floorTexture.dispose();
      northSign.dispose();
      southSign.dispose();
      westLabel.dispose();
      eastLabel.dispose();
    };
  }, [floorTexture, northSign, southSign, westLabel, eastLabel]);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[20.2, 16.2]} />
        <meshStandardMaterial map={floorTexture} roughness={0.35} metalness={0.05} />
      </mesh>

      {/* Subtle Crimson Runner Carpet guiding from South Wall to Pedestal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 3.2]}>
        <planeGeometry args={[2.6, 8.2]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.9} />
      </mesh>

      {/* Ceiling & Warm Skylight Beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.7, 0]}>
        <planeGeometry args={[20.2, 16.2]} />
        <meshStandardMaterial color="#FAF6F0" roughness={0.9} />
      </mesh>
      {[-5, 0, 5].map((z) => (
        <mesh key={z} position={[0, 4.55, z]}>
          <boxGeometry args={[20, 0.22, 0.28]} />
          <meshStandardMaterial color="#DFD2C0" roughness={0.7} />
        </mesh>
      ))}

      {/* Outer Gallery Walls */}
      <mesh position={[0, 2.35, -8]}>
        <boxGeometry args={[20.2, 4.7, 0.24]} />
        <meshStandardMaterial color="#F6F1EA" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.35, 8]}>
        <boxGeometry args={[20.2, 4.7, 0.24]} />
        <meshStandardMaterial color="#F6F1EA" roughness={0.85} />
      </mesh>
      <mesh position={[-10, 2.35, 0]}>
        <boxGeometry args={[0.24, 4.7, 16.2]} />
        <meshStandardMaterial color="#F4ECE2" roughness={0.85} />
      </mesh>
      <mesh position={[10, 2.35, 0]}>
        <boxGeometry args={[0.24, 4.7, 16.2]} />
        <meshStandardMaterial color="#F4ECE2" roughness={0.85} />
      </mesh>

      {/* Crimson Wainscot Trim along North & South Walls */}
      <mesh position={[0, 0.22, -7.86]}>
        <boxGeometry args={[19.8, 0.44, 0.06]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.22, 7.86]}>
        <boxGeometry args={[19.8, 0.44, 0.06]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.65} />
      </mesh>

      {/* Architectural Wall Signage */}
      <mesh position={[0, 3.92, -7.84]}>
        <boxGeometry args={[4.4, 1.05, 0.08]} />
        <meshStandardMaterial
          map={northSign}
          emissive="#E8C574"
          emissiveMap={northSign}
          emissiveIntensity={0.45}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 3.92, 7.84]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[4.4, 1.05, 0.08]} />
        <meshStandardMaterial
          map={southSign}
          emissive="#E8C574"
          emissiveMap={southSign}
          emissiveIntensity={0.32}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[-9.86, 3.92, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4.2, 0.52]} />
        <meshStandardMaterial map={westLabel} roughness={0.5} />
      </mesh>
      <mesh position={[9.86, 3.92, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[4.2, 0.52]} />
        <meshStandardMaterial map={eastLabel} roughness={0.5} />
      </mesh>

      {/* Central Celebration Pedestal (Cake 22 + Toga S.Kep.) */}
      <CenterCelebrationPedestal
        candlesLit={candlesLit}
        cakeSliced={cakeSliced}
        nearCake={nearCake}
        onOpenCakeModal={onOpenCakeModal}
      />

      {/* Two Double-Sided Center-South Gallery Easels */}
      <AtriumEaselStand position={[-3.0, 0, 2.75]} />
      <AtriumEaselStand position={[3.0, 0, 2.75]} />

      {/* 20 Aspect-Fit Interactive Framed Photos */}
      {exhibits.map((placement) => (
        <FramedExhibit
          key={`${placement.slotIndex}-${placement.memory.id}`}
          placement={placement}
          isNearby={nearbyExhibitId === placement.memory.id}
          onSelect={onSelectExhibit}
        />
      ))}

      {/* Oak Gallery Benches */}
      <OakBench position={[-4.8, 0, 0]} />
      <OakBench position={[4.8, 0, 0]} />

      {/* Indoor Potted Plants */}
      <PottedPlant position={[-8.8, 0, -6.8]} />
      <PottedPlant position={[8.8, 0, -6.8]} />
      <PottedPlant position={[-8.8, 0, 6.8]} />
      <PottedPlant position={[8.8, 0, 6.8]} />
    </group>
  );
}
