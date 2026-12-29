import { MEMORIES } from '../../data/memories';
import { ALBUM_COLLECTIONS } from '../../data/photoManifest';
import type { AlbumPhoto, MemoryChapter, MemoryItem } from '../../types/celebration';

export interface MuseumExhibitPlacement {
  slotIndex: number;
  memory: MemoryItem;
  position: [number, number, number];
  rotationY: number;
  viewPoint: [number, number, number];
  isEasel?: boolean;
}

export interface AabbObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type MuseumCollectionId = 'curated' | 'couple' | 'trips' | 'candids';

export interface MuseumCollectionOption {
  id: MuseumCollectionId;
  label: string;
}

export const MUSEUM_COLLECTIONS: MuseumCollectionOption[] = [
  { id: 'curated', label: 'Highlight & Kita' },
  { id: 'couple', label: 'Denny & Rima' },
  { id: 'trips', label: 'Bogor & Heritage' },
  { id: 'candids', label: 'Tutupan & Watukarung' },
];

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
  // Standing Center-South Photo Easels (left & right)
  { minX: -3.55, maxX: -2.45, minZ: 2.35, maxZ: 3.15 },
  { minX: 2.45, maxX: 3.55, minZ: 2.35, maxZ: 3.15 },
];

interface SlotTransform {
  position: [number, number, number];
  rotationY: number;
  viewPoint: [number, number, number];
  isEasel?: boolean;
}

// 20 Museum Frame Slots across all 4 walls + 2 double-sided atrium easels
export const MUSEUM_SLOTS: SlotTransform[] = [
  // 0..3: West Wall (22nd Birthday Wing)
  { position: [-9.82, 2.05, -4.6], rotationY: Math.PI / 2, viewPoint: [-7.9, 0, -4.6] },
  { position: [-9.82, 2.05, -1.55], rotationY: Math.PI / 2, viewPoint: [-7.9, 0, -1.55] },
  { position: [-9.82, 2.05, 1.55], rotationY: Math.PI / 2, viewPoint: [-7.9, 0, 1.55] },
  { position: [-9.82, 2.05, 4.6], rotationY: Math.PI / 2, viewPoint: [-7.9, 0, 4.6] },

  // 4..7: North Wall (Wisuda S.Kep. & Profesi Ners Wing)
  { position: [-5.6, 2.05, -7.82], rotationY: 0, viewPoint: [-5.6, 0, -5.9] },
  { position: [-1.9, 2.05, -7.82], rotationY: 0, viewPoint: [-1.9, 0, -5.9] },
  { position: [1.9, 2.05, -7.82], rotationY: 0, viewPoint: [1.9, 0, -5.9] },
  { position: [5.6, 2.05, -7.82], rotationY: 0, viewPoint: [5.6, 0, -5.9] },

  // 8..11: East Wall (Anniversary 06 Jan Wing)
  { position: [9.82, 2.05, -4.6], rotationY: -Math.PI / 2, viewPoint: [7.9, 0, -4.6] },
  { position: [9.82, 2.05, -1.55], rotationY: -Math.PI / 2, viewPoint: [7.9, 0, -1.55] },
  { position: [9.82, 2.05, 1.55], rotationY: -Math.PI / 2, viewPoint: [7.9, 0, 1.55] },
  { position: [9.82, 2.05, 4.6], rotationY: -Math.PI / 2, viewPoint: [7.9, 0, 4.6] },

  // 12..15: South Wall (Galeri Denny & Rima Wing)
  { position: [5.6, 2.05, 7.82], rotationY: Math.PI, viewPoint: [5.6, 0, 5.9] },
  { position: [1.9, 2.05, 7.82], rotationY: Math.PI, viewPoint: [1.9, 0, 5.9] },
  { position: [-1.9, 2.05, 7.82], rotationY: Math.PI, viewPoint: [-1.9, 0, 5.9] },
  { position: [-5.6, 2.05, 7.82], rotationY: Math.PI, viewPoint: [-5.6, 0, 5.9] },

  // 16..19: Two Standing Double-Sided Atrium Easels (Denny & Rima featured center!)
  { position: [-3.0, 1.8, 2.52], rotationY: Math.PI, viewPoint: [-3.0, 0, 0.9], isEasel: true },
  { position: [-3.0, 1.8, 2.98], rotationY: 0, viewPoint: [-3.0, 0, 4.5], isEasel: true },
  { position: [3.0, 1.8, 2.52], rotationY: Math.PI, viewPoint: [3.0, 0, 0.9], isEasel: true },
  { position: [3.0, 1.8, 2.98], rotationY: 0, viewPoint: [3.0, 0, 4.5], isEasel: true },
];

function albumPhotoToMemory(photo: AlbumPhoto, wing: MemoryChapter, slot: number): MemoryItem {
  return {
    id: `museum-${wing}-${slot}-${photo.id}`,
    title: photo.title,
    date: photo.date,
    chapter: photo.chapter,
    story: photo.story,
    photoUrl: photo.url,
    aspectRatio: photo.aspectRatio,
    museumWing: wing,
    museumSlot: slot,
    accentTone: '#9E1B24',
  };
}

function getAlbumPhotos(albumId: string): AlbumPhoto[] {
  return ALBUM_COLLECTIONS.find((a) => a.id === albumId)?.photos ?? [];
}

function fillFromPool(pool: MemoryItem[], targetCount: number): MemoryItem[] {
  if (pool.length === 0) return MEMORIES.slice(0, targetCount);
  const out: MemoryItem[] = [];
  for (let i = 0; i < targetCount; i++) {
    out.push(pool[i % pool.length]);
  }
  return out;
}

export function buildMuseumExhibits(collectionId: MuseumCollectionId): MuseumExhibitPlacement[] {
  const dennyRima = getAlbumPhotos('denny-rima');
  const bogor = getAlbumPhotos('bogor');
  const heritage = getAlbumPhotos('heritage');
  const tutupan = getAlbumPhotos('kenangan-tutupan');
  const watukarung = getAlbumPhotos('watukarung');
  const ogelRima = getAlbumPhotos('ogel-rima');
  const rimaCilik = getAlbumPhotos('rima-cilik');

  let pool: MemoryItem[];

  if (collectionId === 'couple') {
    const coupleItems = dennyRima.map((p, i) =>
      albumPhotoToMemory(
        {
          ...p,
          title: `Denny & Rima #${String(i + 1).padStart(2, '0')}`,
          story: 'Potret asli kebersamaan Denny & Rima yang dipajang khusus di Museum Galeri Demany.',
        },
        'anniversary',
        i,
      ),
    );
    const bonus = [
      MEMORIES.find((m) => m.id === 'mem-09'),
      MEMORIES.find((m) => m.id === 'mem-10'),
      ...ogelRima.map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
      ...rimaCilik.map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
    ].filter((x): x is MemoryItem => Boolean(x));
    pool = fillFromPool([...coupleItems, ...bonus], MUSEUM_SLOTS.length);
  } else if (collectionId === 'trips') {
    const tripItems = [
      ...bogor.slice(0, 10).map((p, i) => albumPhotoToMemory(p, 'anniversary', i)),
      ...heritage.slice(0, 10).map((p, i) => albumPhotoToMemory(p, 'anniversary', i)),
    ];
    pool = fillFromPool(tripItems, MUSEUM_SLOTS.length);
  } else if (collectionId === 'candids') {
    const candidItems = [
      ...tutupan.slice(0, 10).map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
      ...watukarung.map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
      ...ogelRima.map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
      ...rimaCilik.map((p, i) => albumPhotoToMemory(p, 'birthday', i)),
    ];
    pool = fillFromPool(candidItems, MUSEUM_SLOTS.length);
  } else {
    // Default "Highlight & Kita": 12 core milestones + 8 Denny & Rima couple photos on South Wall & Easels!
    const coupleHighlights = dennyRima.slice(0, 8).map((p, i) =>
      albumPhotoToMemory(
        {
          ...p,
          title: `Denny & Rima #${String(i + 1).padStart(2, '0')}`,
          story: 'Salah satu momen terbaik kita berdua yang selalu pengen aku simpan selamanya.',
        },
        'anniversary',
        i,
      ),
    );
    pool = fillFromPool([...MEMORIES, ...coupleHighlights], MUSEUM_SLOTS.length);
  }

  return MUSEUM_SLOTS.map((slot, i) => ({
    slotIndex: i,
    memory: pool[i],
    position: slot.position,
    rotationY: slot.rotationY,
    viewPoint: slot.viewPoint,
    isEasel: slot.isEasel,
  }));
}

export const MUSEUM_EXHIBITS: MuseumExhibitPlacement[] = buildMuseumExhibits('curated');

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
  if (z > 3.6) return 'Galeri Denny & Rima';
  return 'Atrium Utama DEMANY';
}
