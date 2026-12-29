import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createKeepsakePlaceholder } from '../../data/memories';
import { MUSEUM_EXHIBITS, type MuseumExhibitPlacement } from './museumLayout';

function createMarbleFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE6DA';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle warm travertine tiles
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

function createSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#241F1C';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#E8C574';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 988, 220);

    ctx.fillStyle = '#E8C574';
    ctx.font = '700 94px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 512, 114);

    ctx.fillStyle = '#FAF6F0';
    ctx.font = '500 32px sans-serif';
    ctx.fillText(subtitle, 512, 192);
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

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    const loadFallback = () => {
      const placeholderUrl = createKeepsakePlaceholder(placement.memory);
      loader.load(placeholderUrl, (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      });
    };

    loader.load(
      encodeURI(placement.memory.photoUrl),
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      () => {
        loadFallback();
      },
    );

    return () => {
      active = false;
    };
  }, [placement.memory]);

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

      {/* Photo Canvas */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[1.52, 1.82]} />
        {texture ? (
          <meshStandardMaterial map={texture} roughness={0.5} />
        ) : (
          <meshStandardMaterial color="#EFE4D4" roughness={0.8} />
        )}
      </mesh>

      {/* Overhead Gallery Sconce Light Bar */}
      <mesh position={[0, 1.38, 0.24]}>
        <boxGeometry args={[1.15, 0.06, 0.12]} />
        <meshStandardMaterial color="#2B2625" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.34, 0.24]}>
        <boxGeometry args={[1.0, 0.03, 0.06]} />
        <meshStandardMaterial color="#FFF3D6" emissive="#FFE3A3" emissiveIntensity={1.2} />
      </mesh>

      {/* Small Brass Placard */}
      <mesh position={[0, -1.32, 0.04]}>
        <boxGeometry args={[0.72, 0.18, 0.03]} />
        <meshStandardMaterial color="#C99A45" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

function CenterCelebrationPedestal() {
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
      {/* Circular Marble Pedestal */}
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.25, 1.38, 1.04, 32]} />
        <meshStandardMaterial color="#FAF6F0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.06, 32]} />
        <meshStandardMaterial color="#C99A45" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Procedural 3D Birthday Cake "22" */}
      <group position={[-0.38, 1.09, 0.05]}>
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
        {/* Two Candles (representing 22) */}
        <mesh position={[-0.08, 0.72, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
          <meshStandardMaterial color="#9E1B24" />
        </mesh>
        <mesh position={[0.08, 0.72, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
          <meshStandardMaterial color="#9E1B24" />
        </mesh>
        <mesh ref={flame1Ref} position={[-0.08, 0.87, 0]}>
          <coneGeometry args={[0.035, 0.09, 8]} />
          <meshStandardMaterial color="#FFD56B" emissive="#FFAE2B" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={flame2Ref} position={[0.08, 0.87, 0]}>
          <coneGeometry args={[0.035, 0.09, 8]} />
          <meshStandardMaterial color="#FFD56B" emissive="#FFAE2B" emissiveIntensity={1.6} />
        </mesh>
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
        {/* Gold Tassel */}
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
  nearbyExhibitId,
  onSelectExhibit,
}: {
  nearbyExhibitId: string | null;
  onSelectExhibit: (placement: MuseumExhibitPlacement) => void;
}) {
  const floorTexture = useMemo(() => createMarbleFloorTexture(), []);
  const signTexture = useMemo(
    () => createSignTexture('DEMANY', 'Museum Galeri Denny & Rima  /  06 Januari'),
    [],
  );

  useEffect(() => {
    return () => {
      floorTexture.dispose();
      signTexture.dispose();
    };
  }, [floorTexture, signTexture]);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[20.2, 16.2]} />
        <meshStandardMaterial map={floorTexture} roughness={0.35} metalness={0.05} />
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
      {/* North Wall */}
      <mesh position={[0, 2.35, -8]}>
        <boxGeometry args={[20.2, 4.7, 0.24]} />
        <meshStandardMaterial color="#F6F1EA" roughness={0.85} />
      </mesh>
      {/* South Wall */}
      <mesh position={[0, 2.35, 8]}>
        <boxGeometry args={[20.2, 4.7, 0.24]} />
        <meshStandardMaterial color="#F6F1EA" roughness={0.85} />
      </mesh>
      {/* West Wall */}
      <mesh position={[-10, 2.35, 0]}>
        <boxGeometry args={[0.24, 4.7, 16.2]} />
        <meshStandardMaterial color="#F4ECE2" roughness={0.85} />
      </mesh>
      {/* East Wall */}
      <mesh position={[10, 2.35, 0]}>
        <boxGeometry args={[0.24, 4.7, 16.2]} />
        <meshStandardMaterial color="#F4ECE2" roughness={0.85} />
      </mesh>

      {/* Crimson Accent Wainscot Trim along North Wall */}
      <mesh position={[0, 0.22, -7.86]}>
        <boxGeometry args={[19.8, 0.44, 0.06]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.65} />
      </mesh>

      {/* DEMANY Architectural Wall Signage (North Upper Wall) */}
      <mesh position={[0, 3.88, -7.84]}>
        <boxGeometry args={[4.4, 1.05, 0.08]} />
        <meshStandardMaterial
          map={signTexture}
          emissive="#E8C574"
          emissiveMap={signTexture}
          emissiveIntensity={0.45}
          roughness={0.35}
        />
      </mesh>

      {/* Central Celebration Pedestal (Cake 22 + Toga S.Kep.) */}
      <CenterCelebrationPedestal />

      {/* 12 Interactive Framed Photos */}
      {MUSEUM_EXHIBITS.map((placement) => (
        <FramedExhibit
          key={placement.memory.id}
          placement={placement}
          isNearby={nearbyExhibitId === placement.memory.id}
          onSelect={onSelectExhibit}
        />
      ))}

      {/* Oak Gallery Benches */}
      <OakBench position={[-4.8, 0, 0]} />
      <OakBench position={[4.8, 0, 0]} />

      {/* Indoor Potted Plants in Corners */}
      <PottedPlant position={[-8.8, 0, -6.8]} />
      <PottedPlant position={[8.8, 0, -6.8]} />
      <PottedPlant position={[-8.8, 0, 6.8]} />
      <PottedPlant position={[8.8, 0, 6.8]} />
    </group>
  );
}
