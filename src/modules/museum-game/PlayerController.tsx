import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getWingName,
  resolvePlayerCollision,
  type MuseumExhibitPlacement,
} from './museumLayout';

interface PlayerControllerProps {
  exhibits: MuseumExhibitPlacement[];
  rimaRef: React.RefObject<THREE.Group>;
  speedRef: React.MutableRefObject<number>;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  orbitDeltaRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
  rimaPosRef: React.MutableRefObject<{ x: number; z: number }>;
  activeModal: MuseumExhibitPlacement | null;
  cakeModalOpen?: boolean;
  onNearbyChange: (exhibit: MuseumExhibitPlacement | null) => void;
  onNearCakeChange: (near: boolean) => void;
  onWingChange: (wingName: string) => void;
  onInspectNearby: () => void;
  onInteractCake: () => void;
}

export function PlayerController({
  exhibits,
  rimaRef,
  speedRef,
  joystickRef,
  orbitDeltaRef,
  rimaPosRef,
  activeModal,
  cakeModalOpen = false,
  onNearbyChange,
  onNearCakeChange,
  onWingChange,
  onInspectNearby,
  onInteractCake,
}: PlayerControllerProps) {
  const { camera } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(0);
  const pitchRef = useRef(0.32);
  const lastNearbyIdRef = useRef<string | null>(null);
  const lastNearCakeRef = useRef<boolean>(false);
  const lastWingRef = useRef<string>('Atrium Utama DEMANY');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      if (k === 'e' && !activeModal && !cakeModalOpen) {
        if (lastNearbyIdRef.current) {
          onInspectNearby();
        } else if (lastNearCakeRef.current) {
          onInteractCake();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeModal, cakeModalOpen, onInspectNearby, onInteractCake]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rima = rimaRef.current;
    if (!rima) return;

    // Apply pointer camera orbit deltas
    if (orbitDeltaRef.current.yaw !== 0 || orbitDeltaRef.current.pitch !== 0) {
      yawRef.current -= orbitDeltaRef.current.yaw;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + orbitDeltaRef.current.pitch,
        0.14,
        0.72,
      );
      orbitDeltaRef.current.yaw = 0;
      orbitDeltaRef.current.pitch = 0;
    }

    // Gather movement input (WASD / Arrows + Mobile Virtual Joystick)
    let inputX = joystickRef.current.x;
    let inputY = joystickRef.current.y;

    if (!activeModal && !cakeModalOpen) {
      const keys = keysRef.current;
      if (keys.has('w') || keys.has('arrowup')) inputY -= 1;
      if (keys.has('s') || keys.has('arrowdown')) inputY += 1;
      if (keys.has('a') || keys.has('arrowleft')) inputX -= 1;
      if (keys.has('d') || keys.has('arrowright')) inputX += 1;
    } else {
      inputX = 0;
      inputY = 0;
    }

    const mag = Math.hypot(inputX, inputY);
    if (mag > 0.06) {
      const nx = inputX / Math.max(1, mag);
      const ny = inputY / Math.max(1, mag);

      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);
      const moveX = nx * cosY + ny * sinY;
      const moveZ = -nx * sinY + ny * cosY;

      const walkSpeed = 4.2;
      const [rx, rz] = resolvePlayerCollision(
        rima.position.x,
        rima.position.z,
        rima.position.x + moveX * walkSpeed * dt,
        rima.position.z + moveZ * walkSpeed * dt,
      );

      rima.position.x = rx;
      rima.position.z = rz;
      speedRef.current = Math.min(1, mag);

      // Turn Rima toward movement direction
      const targetRot = Math.atan2(moveX, moveZ);
      let diff = targetRot - rima.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rima.rotation.y += diff * Math.min(1, dt * 11);
    } else {
      speedRef.current = 0;
    }

    rimaPosRef.current.x = rima.position.x;
    rimaPosRef.current.z = rima.position.z;

    // Smooth third-person follow camera (or zoomed exhibit focus when modal open)
    const camDist = activeModal ? 2.8 : 4.6;
    const camHeight = activeModal ? 1.85 : 1.55 + Math.sin(pitchRef.current) * 3.1;
    const horizDist = Math.cos(pitchRef.current) * camDist;

    const desiredCamX = rima.position.x + Math.sin(yawRef.current) * horizDist;
    const desiredCamZ = rima.position.z + Math.cos(yawRef.current) * horizDist;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      THREE.MathUtils.clamp(desiredCamX, -9.4, 9.4),
      7,
      dt,
    );
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camHeight, 7, dt);
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      THREE.MathUtils.clamp(desiredCamZ, -7.4, 7.4),
      7,
      dt,
    );

    const lookTarget = activeModal
      ? new THREE.Vector3(...activeModal.position)
      : new THREE.Vector3(rima.position.x, 1.35, rima.position.z);
    camera.lookAt(lookTarget);

    // Check nearest exhibit proximity
    let closest: MuseumExhibitPlacement | null = null;
    let bestDist = 3.1;
    for (const ex of exhibits) {
      const d = Math.hypot(
        rima.position.x - ex.position[0],
        rima.position.z - ex.position[2],
      );
      if (d < bestDist) {
        bestDist = d;
        closest = ex;
      }
    }

    const nextId = closest?.memory.id ?? null;
    if (nextId !== lastNearbyIdRef.current) {
      lastNearbyIdRef.current = nextId;
      onNearbyChange(closest);
    }

    // Check proximity to Center Celebration Pedestal (Birthday Cake "22")
    const cakeDist = Math.hypot(rima.position.x, rima.position.z + 0.5);
    const nearCake = cakeDist < 2.85;
    if (nearCake !== lastNearCakeRef.current) {
      lastNearCakeRef.current = nearCake;
      onNearCakeChange(nearCake);
    }

    const wing = getWingName(rima.position.x, rima.position.z);
    if (wing !== lastWingRef.current) {
      lastWingRef.current = wing;
      onWingChange(wing);
    }
  });

  return null;
}
