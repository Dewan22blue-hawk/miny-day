import { MEMORIES } from '../../data/memories';
import type { MemoryItem } from '../../types/celebration';

export interface MuseumExhibitPlacement {
  memory: MemoryItem;
  position: [number, number, number];
  rotationY: number;
  viewPoint: [number, number, number];
}

export interface AabbObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const HALL_BOUNDS = {
  minX: -9.15,
  maxX: 9.15,
  minZ: -7.15,
  maxZ: 7.15,
};

export const OBSTACLES: AabbObstacle[] = [
  // Central Celebration Pedestal
  { minX: -1.75, maxX: 1.75, minZ: -2.25, maxZ: 1.25 },
  // West Oak Bench
  { minX: -5.4, maxX: -4.2, minZ: -1.5, maxZ: 1.5 },
  // East Oak Bench
  { minX: 4.2, maxX: 5.4, minZ: -1.5, maxZ: 1.5 },
];

export const MUSEUM_EXHIBITS: MuseumExhibitPlacement[] = (() => {
  const result: MuseumExhibitPlacement[] = [];

  const westZ = [-4.6, -1.55, 1.55, 4.6];
  const northX = [-5.6, -1.9, 1.9, 5.6];
  const eastZ = [-4.6, -1.55, 1.55, 4.6];

  const birthday = MEMORIES.filter((m) => m.museumWing === 'birthday');
  const graduation = MEMORIES.filter((m) => m.museumWing === 'graduation');
  const anniversary = MEMORIES.filter((m) => m.museumWing === 'anniversary');

  birthday.forEach((memory, i) => {
    const z = westZ[i] ?? 0;
    result.push({
      memory,
      position: [-9.82, 2.05, z],
      rotationY: Math.PI / 2,
      viewPoint: [-7.9, 0, z],
    });
  });

  graduation.forEach((memory, i) => {
    const x = northX[i] ?? 0;
    result.push({
      memory,
      position: [x, 2.05, -7.82],
      rotationY: 0,
      viewPoint: [x, 0, -5.9],
    });
  });

  anniversary.forEach((memory, i) => {
    const z = eastZ[i] ?? 0;
    result.push({
      memory,
      position: [9.82, 2.05, z],
      rotationY: -Math.PI / 2,
      viewPoint: [7.9, 0, z],
    });
  });

  return result;
})();

export function resolvePlayerCollision(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
): [number, number] {
  let x = Math.max(HALL_BOUNDS.minX, Math.min(HALL_BOUNDS.maxX, nextX));
  let z = Math.max(HALL_BOUNDS.minZ, Math.min(HALL_BOUNDS.maxZ, nextZ));

  for (const box of OBSTACLES) {
    if (x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ) {
      // Slide along whichever axis stays clear
      const xClear = prevX <= box.minX || prevX >= box.maxX;
      const zClear = prevZ <= box.minZ || prevZ >= box.maxZ;
      if (xClear && !zClear) {
        x = prevX <= box.minX ? box.minX : box.maxX;
      } else if (zClear && !xClear) {
        z = prevZ <= box.minZ ? box.minZ : box.maxZ;
      } else {
        x = prevX;
        z = prevZ;
      }
    }
  }

  return [x, z];
}

export function getWingName(x: number, z: number): string {
  if (x < -4.2) return 'Sayap 22nd Birthday';
  if (x > 4.2) return 'Sayap Anniversary 06 Jan';
  if (z < -3.2) return 'Sayap Wisuda S.Kep. & Ners';
  return 'Atrium Utama DEMANY';
}
