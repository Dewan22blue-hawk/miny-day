export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const PAPER_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const POLAROID_SPRING = {
  type: 'spring' as const,
  stiffness: 310,
  damping: 24,
};

export const SNAP_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
};

export function createRevealVariants(reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1, y: 0 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.01 } },
    };
  }
  return {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.52, ease: EDITORIAL_EASE },
    },
  };
}

export interface ScrapbookChapterMeta {
  id: string;
  num: string;
  label: string;
  shortLabel: string;
}

export const SCRAPBOOK_CHAPTERS: ScrapbookChapterMeta[] = [
  { id: 'scrapbook-notebook', num: '01', label: 'Flipbook 3D', shortLabel: 'Buku' },
  { id: 'scrapbook-letters', num: '02', label: 'Wisuda & Anniv', shortLabel: 'Surat' },
  { id: 'scrapbook-glowup', num: '03', label: 'Rima Then & Now', shortLabel: 'Glow-Up' },
  { id: 'scrapbook-filmstrip', num: '04', label: 'Roll 35mm', shortLabel: 'Film' },
  { id: 'scrapbook-albums', num: '05', label: 'Carousel Album', shortLabel: 'Album' },
  { id: 'scrapbook-pelaminan', num: '06', label: 'Bismillah 2029', shortLabel: 'Doa' },
  { id: 'scrapbook-closing', num: '07', label: 'Kaset & Museum', shortLabel: 'Kaset' },
];
