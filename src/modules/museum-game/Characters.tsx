import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { DENNY_MUSEUM_LINES } from '../../data/memories';

interface RimaCharacterProps {
  groupRef: React.RefObject<THREE.Group>;
  speedRef: React.MutableRefObject<number>;
  wearingToga: boolean;
}

export function RimaCharacter({ groupRef, speedRef, wearingToga }: RimaCharacterProps) {
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const speed = speedRef.current;

    if (speed > 0.05) {
      walkPhase.current += dt * 10.5;
    } else {
      walkPhase.current = THREE.MathUtils.damp(walkPhase.current, 0, 8, dt);
    }

    const swing = speed > 0.05 ? Math.sin(walkPhase.current) * 0.55 : 0;
    const bob = speed > 0.05 ? Math.abs(Math.sin(walkPhase.current)) * 0.06 : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, swing, 12, dt);
    if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, -swing, 12, dt);
    if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -swing * 0.75, 12, dt);
    if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, swing * 0.75, 12, dt);
    if (bodyRef.current) bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, bob, 14, dt);
  });

  return (
    <group ref={groupRef} position={[0, 0, 4.4]}>
      {/* Soft Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#1A1412" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        {/* Legs */}
        <mesh ref={leftLegRef} position={[-0.12, 0.25, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
          <meshStandardMaterial color="#F2C8B0" roughness={0.6} />
        </mesh>
        <mesh ref={rightLegRef} position={[0.12, 0.25, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
          <meshStandardMaterial color="#F2C8B0" roughness={0.6} />
        </mesh>

        {/* Celebration Dress (Cream + Crimson) */}
        <mesh position={[0, 0.68, 0]}>
          <coneGeometry args={[0.34, 0.62, 18]} />
          <meshStandardMaterial color={wearingToga ? '#1F1B1A' : '#9E1B24'} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.19, 0.24, 0.3, 16]} />
          <meshStandardMaterial color={wearingToga ? '#1F1B1A' : '#FAF6F0'} roughness={0.65} />
        </mesh>

        {/* Optional Gold S.Kep. Sash */}
        {wearingToga && (
          <mesh position={[0, 0.82, 0.14]} rotation={[0, 0, -0.58]}>
            <boxGeometry args={[0.1, 0.56, 0.06]} />
            <meshStandardMaterial color="#E8C574" metalness={0.35} roughness={0.4} />
          </mesh>
        )}

        {/* Arms */}
        <mesh ref={leftArmRef} position={[-0.27, 0.82, 0]} rotation={[0, 0, 0.22]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
          <meshStandardMaterial color={wearingToga ? '#1F1B1A' : '#FAF6F0'} roughness={0.6} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.27, 0.82, 0]} rotation={[0, 0, -0.22]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
          <meshStandardMaterial color={wearingToga ? '#1F1B1A' : '#FAF6F0'} roughness={0.6} />
        </mesh>

        {/* Chibi Head */}
        <group position={[0, 1.32, 0]}>
          <mesh>
            <sphereGeometry args={[0.31, 20, 20]} />
            <meshStandardMaterial color="#F6D2BD" roughness={0.55} />
          </mesh>
          {/* Hair Cap & Back Hair */}
          <mesh position={[0, 0.06, -0.04]}>
            <sphereGeometry args={[0.325, 20, 20]} />
            <meshStandardMaterial color="#2B1F1B" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.14, -0.18]}>
            <capsuleGeometry args={[0.22, 0.24, 8, 12]} />
            <meshStandardMaterial color="#2B1F1B" roughness={0.75} />
          </mesh>
          {/* Eyes & Rosy Cheeks */}
          <mesh position={[-0.1, 0.01, 0.27]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#1A1514" roughness={0.2} />
          </mesh>
          <mesh position={[0.1, 0.01, 0.27]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#1A1514" roughness={0.2} />
          </mesh>
          <mesh position={[-0.17, -0.06, 0.25]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#F08A9B" roughness={0.8} />
          </mesh>
          <mesh position={[0.17, -0.06, 0.25]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#F08A9B" roughness={0.8} />
          </mesh>

          {/* Toggleable Mini Graduation Cap (Toga S.Kep.) */}
          {wearingToga && (
            <group position={[0, 0.34, 0]}>
              <mesh>
                <cylinderGeometry args={[0.18, 0.2, 0.1, 16]} />
                <meshStandardMaterial color="#1B1715" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.06, 0]} rotation={[0, Math.PI / 4, 0]}>
                <boxGeometry args={[0.48, 0.035, 0.48]} />
                <meshStandardMaterial color="#1B1715" roughness={0.5} />
              </mesh>
              <mesh position={[0.22, -0.04, 0.14]}>
                <cylinderGeometry args={[0.012, 0.02, 0.24, 6]} />
                <meshStandardMaterial color="#E8C574" metalness={0.5} roughness={0.3} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

interface DennyCompanionProps {
  rimaRef: React.RefObject<THREE.Group>;
  dennyPosRef: React.MutableRefObject<{ x: number; z: number }>;
  hideBubble?: boolean;
}

export function DennyCompanion({ rimaRef, dennyPosRef, hideBubble = false }: DennyCompanionProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);

  const [bubbleLine, setBubbleLine] = useState<string | null>(DENNY_MUSEUM_LINES[0]);

  useEffect(() => {
    let idx = 0;
    const interval = window.setInterval(() => {
      idx = (idx + 1) % DENNY_MUSEUM_LINES.length;
      setBubbleLine(DENNY_MUSEUM_LINES[idx]);
    }, 6500);
    return () => window.clearInterval(interval);
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const denny = groupRef.current;
    const rima = rimaRef.current;
    if (!denny || !rima) return;

    const dx = rima.position.x - denny.position.x;
    const dz = rima.position.z - denny.position.z;
    const dist = Math.hypot(dx, dz);

    let moving = false;
    if (dist > 1.85) {
      moving = true;
      const moveSpeed = Math.min(3.4, (dist - 1.35) * 2.1);
      denny.position.x += (dx / dist) * moveSpeed * dt;
      denny.position.z += (dz / dist) * moveSpeed * dt;
    }

    dennyPosRef.current.x = denny.position.x;
    dennyPosRef.current.z = denny.position.z;

    // Smoothly turn to face Rima
    const targetYaw = Math.atan2(dx, dz);
    let diff = targetYaw - denny.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    denny.rotation.y += diff * Math.min(1, dt * 6);

    if (moving) {
      walkPhase.current += dt * 10;
    } else {
      walkPhase.current = THREE.MathUtils.damp(walkPhase.current, 0, 8, dt);
    }

    const swing = moving ? Math.sin(walkPhase.current) * 0.5 : 0;
    const bob = moving ? Math.abs(Math.sin(walkPhase.current)) * 0.05 : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, swing, 12, dt);
    if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, -swing, 12, dt);
    if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -swing * 0.7, 12, dt);
    if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, swing * 0.7, 12, dt);
    if (bodyRef.current) bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, bob, 14, dt);
  });

  return (
    <group ref={groupRef} position={[1.35, 0, 4.9]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#1A1412" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        <mesh ref={leftLegRef} position={[-0.12, 0.28, 0]}>
          <capsuleGeometry args={[0.08, 0.3, 6, 10]} />
          <meshStandardMaterial color="#3A3532" roughness={0.75} />
        </mesh>
        <mesh ref={rightLegRef} position={[0.12, 0.28, 0]}>
          <capsuleGeometry args={[0.08, 0.3, 6, 10]} />
          <meshStandardMaterial color="#3A3532" roughness={0.75} />
        </mesh>

        {/* Smart Jacket */}
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.44, 0.56, 0.26]} />
          <meshStandardMaterial color="#273242" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.8, 0.135]}>
          <boxGeometry args={[0.14, 0.44, 0.02]} />
          <meshStandardMaterial color="#FAF6F0" roughness={0.7} />
        </mesh>

        <mesh ref={leftArmRef} position={[-0.29, 0.8, 0]}>
          <capsuleGeometry args={[0.07, 0.28, 6, 10]} />
          <meshStandardMaterial color="#273242" roughness={0.65} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.29, 0.8, 0]}>
          <capsuleGeometry args={[0.07, 0.28, 6, 10]} />
          <meshStandardMaterial color="#273242" roughness={0.65} />
        </mesh>

        {/* Head */}
        <group position={[0, 1.36, 0]}>
          <mesh>
            <sphereGeometry args={[0.3, 20, 20]} />
            <meshStandardMaterial color="#F2C6AC" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.1, -0.02]}>
            <sphereGeometry args={[0.31, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color="#1E1918" roughness={0.75} />
          </mesh>
          <mesh position={[-0.095, 0.01, 0.26]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#1A1514" roughness={0.2} />
          </mesh>
          <mesh position={[0.095, 0.01, 0.26]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#1A1514" roughness={0.2} />
          </mesh>
        </group>

        {/* Floating Speech Bubble */}
        {bubbleLine && !hideBubble && (
          <Html
            position={[0, 2.02, 0]}
            center
            distanceFactor={10}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="w-max max-w-[205px] rounded-2xl border border-paper-border bg-paper/95 px-3 py-1.5 text-center text-[11px] font-medium leading-snug text-ink shadow-md">
              <span className="block text-[9px] font-bold uppercase tracking-wide text-crimson">
                Denny
              </span>
              {bubbleLine}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
