import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CELEBRATION_META, CHAPTER_LABELS, MEMORIES } from '../../data/memories';
import type { MemoryChapter, MemoryItem } from '../../types/celebration';
import { TiltPhotoCard } from './TiltPhotoCard';

interface GalleryViewProps {
  onOpenPhoto: (items: MemoryItem[], index: number) => void;
}

const CHAPTERS: ('all' | MemoryChapter)[] = ['all', 'birthday', 'graduation', 'anniversary'];

export default function GalleryView({ onOpenPhoto }: GalleryViewProps) {
  const [activeChapter, setActiveChapter] = useState<'all' | MemoryChapter>('all');

  const filtered = useMemo(() => {
    if (activeChapter === 'all') return MEMORIES;
    return MEMORIES.filter((m) => m.chapter === activeChapter);
  }, [activeChapter]);

  return (
    <div className="crimson-linen min-h-[100dvh] w-full text-paper pb-dock-safe">
      <div className="mx-auto max-w-6xl px-4 pt-safe sm:px-6">
        {/* Header */}
        <header className="pt-14 sm:pt-12 pb-6">
          <p className="font-hand text-2xl sm:text-3xl text-gold-light">
            Album Kenangan / {CELEBRATION_META.celebrationDate}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2rem,5vw,3.25rem)] font-bold leading-tight text-paper">
            Galeri {CELEBRATION_META.coupleName}
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-paper/85">
            Semua potongan cerita ulang tahun ke-22 kamu, perjuangan wisuda S.Kep. dan Profesi Ners,
            serta hari jadi kita di tanggal 06 Januari. Ketuk foto mana pun untuk membaca ceritanya.
          </p>

          {/* Chapter Filter Tabs with Framer Motion layoutId */}
          <div
            role="tablist"
            aria-label="Filter bab galeri foto"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CHAPTERS.map((chapter) => {
              const active = activeChapter === chapter;
              const count =
                chapter === 'all'
                  ? MEMORIES.length
                  : MEMORIES.filter((m) => m.chapter === chapter).length;

              return (
                <button
                  key={chapter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveChapter(chapter)}
                  className={`relative min-h-[44px] rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'text-ink'
                      : 'border border-paper/30 bg-crimson-deep/75 text-paper hover:bg-crimson-deep'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-paper shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    {CHAPTER_LABELS[chapter]} ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Masonry Grid or Honest Empty State */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-paper/25 bg-crimson-deep/80 p-10 text-center">
            <h2 className="font-serif text-2xl font-bold text-paper">Belum ada foto di bab ini</h2>
            <p className="mt-2 text-sm text-paper/80">
              Tambahkan foto di src/data/memories.ts atau kembali lihat semua momen.
            </p>
            <button
              type="button"
              onClick={() => setActiveChapter('all')}
              className="mt-5 min-h-[44px] rounded-full bg-gold-light px-5 py-2.5 text-xs font-bold text-ink"
            >
              Tampilkan Semua Momen
            </button>
          </div>
        ) : (
          <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
            {filtered.map((item, idx) => (
              <TiltPhotoCard
                key={item.id}
                item={item}
                onClick={() => onOpenPhoto(filtered, idx)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
