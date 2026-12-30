import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Play, Sparkles } from 'lucide-react';
import { CELEBRATION_META, CHAPTER_LABELS } from '../../data/memories';
import { ALBUM_COLLECTIONS, HIGHLIGHT_PHOTOS } from '../../data/photoManifest';
import { VIDEO_MEMORIES } from '../../data/videos';
import type { AlbumPhoto, MemoryChapter, MemoryItem } from '../../types/celebration';
import { TiltPhotoCard } from './TiltPhotoCard';
import { LivingPolaroidVideoSection } from './LivingPolaroidVideoSection';
import { PrivateTheaterModal } from './PrivateTheaterModal';
import { CinematicMontageModal } from './CinematicMontageModal';
import { RimaGlowUpTransition } from '../../components/gallery/RimaGlowUpTransition';
import { AutoAlbumSlider } from '../../components/gallery/AutoAlbumSlider';
import { RecapAlbumModal } from '../../components/gallery/RecapAlbumModal';

interface GalleryViewProps {
  onOpenPhoto: (items: MemoryItem[], index: number) => void;
}

const CHAPTERS: ('all' | MemoryChapter)[] = ['all', 'birthday', 'graduation', 'anniversary'];

function photoToMemory(p: AlbumPhoto, idx: number): MemoryItem {
  return {
    id: p.id,
    title: p.title,
    date: p.date,
    chapter: p.chapter,
    story: p.story,
    photoUrl: p.url,
    aspectRatio: p.aspectRatio,
    museumWing: p.chapter,
    museumSlot: idx % 4,
    accentTone: p.chapter === 'graduation' ? '#B88933' : p.chapter === 'birthday' ? '#C73848' : '#9E1B24',
  };
}

export default function GalleryView({ onOpenPhoto }: GalleryViewProps) {
  const [activeChapter, setActiveChapter] = useState<'all' | MemoryChapter>('all');
  const [recapOpen, setRecapOpen] = useState(false);
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [cinematicOpen, setCinematicOpen] = useState(false);

  const highlightMemories = useMemo(
    () => HIGHLIGHT_PHOTOS.map((p, idx) => photoToMemory(p, idx)),
    [],
  );

  const filteredHighlights = useMemo(() => {
    if (activeChapter === 'all') return highlightMemories;
    return highlightMemories.filter((m) => m.chapter === activeChapter);
  }, [activeChapter, highlightMemories]);

  const totalUniqueCount = useMemo(
    () =>
      HIGHLIGHT_PHOTOS.length +
      ALBUM_COLLECTIONS.reduce((sum, alb) => sum + alb.photos.length, 0),
    [],
  );

  return (
    <div className="crimson-linen min-h-[100dvh] w-full text-paper pb-dock-safe">
      <div className="mx-auto max-w-6xl px-4 pt-safe sm:px-6 space-y-12">
        {/* Header + Recap Album CTA */}
        <header className="pt-14 sm:pt-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-hand text-2xl sm:text-3xl text-gold-light">
                Album Kenangan / {totalUniqueCount} Foto Asli
              </p>
              <h1 className="mt-1 font-serif text-[clamp(2rem,5vw,3.25rem)] font-bold leading-tight text-paper">
                Galeri {CELEBRATION_META.coupleName}
              </h1>
              <p className="mt-2 max-w-xl text-sm sm:text-base text-paper/85">
                Highlight foto pilihan, transisi Rima Cilik ke Rima Maharani, S.Kep., serta slider
                otomatis untuk setiap perjalanan dan momen favorit kita.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('gallery-videos');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-gold-light/55 bg-crimson-deep/85 px-5 py-3 text-sm font-semibold text-paper shadow-paper transition-colors hover:bg-crimson-deep"
              >
                <Film className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>Video Kita ({VIDEO_MEMORIES.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setRecapOpen(true)}
                className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-gold-light px-6 py-3 text-sm font-bold text-ink shadow-paper transition-transform active:scale-95 hover:opacity-95"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Putar Recap Album Terbaik</span>
              </button>
            </div>
          </div>
        </header>

        {/* SECTION 1: Named Highlights Masonry Showcase */}
        <section aria-label="Foto highlight utama Denny dan Rima">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-hand text-2xl text-gold-light">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Curated Highlights</span>
              </p>
              <h2 className="font-serif text-[clamp(1.65rem,4vw,2.35rem)] font-bold text-paper">
                Momen Paling Berharga
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter highlight galeri"
              className="flex flex-wrap gap-2"
            >
              {CHAPTERS.map((chapter) => {
                const active = activeChapter === chapter;
                const count =
                  chapter === 'all'
                    ? highlightMemories.length
                    : highlightMemories.filter((m) => m.chapter === chapter).length;

                return (
                  <button
                    key={chapter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveChapter(chapter)}
                    className={`relative min-h-[42px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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
          </div>

          <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
            {filteredHighlights.map((item, idx) => (
              <TiltPhotoCard
                key={item.id}
                item={item}
                onClick={() => onOpenPhoto(filteredHighlights, idx)}
              />
            ))}
          </div>
        </section>

        {/* SECTION 2: Living Polaroids & Denara Private Screening Theater */}
        <LivingPolaroidVideoSection
          videos={VIDEO_MEMORIES}
          onSelectVideo={(idx) => setActiveVideoIndex(idx)}
          onPlayAllCinematic={() => setCinematicOpen(true)}
        />

        {/* SECTION 3: Rima Cilik -> Rima Dewasa Interactive Glow-Up Transition */}
        <RimaGlowUpTransition />

        {/* SECTION 3: Automatic Folder Album Sliders */}
        <section aria-label="Slider otomatis album per perjalanan" className="space-y-6">
          <div>
            <p className="font-hand text-2xl text-gold-light">Auto-Slider Collections</p>
            <h2 className="font-serif text-[clamp(1.65rem,4vw,2.35rem)] font-bold text-paper">
              Recap Album Per Perjalanan
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-paper/80">
              Setiap folder berputar otomatis. Geser foto secara manual, ketuk untuk memperbesar,
              atau buka grid penuhnya.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {ALBUM_COLLECTIONS.map((album) => (
              <AutoAlbumSlider
                key={album.id}
                album={album}
                onOpenPhoto={onOpenPhoto}
              />
            ))}
          </div>
        </section>
      </div>

      <RecapAlbumModal open={recapOpen} onClose={() => setRecapOpen(false)} />

      <PrivateTheaterModal
        videos={VIDEO_MEMORIES}
        activeIndex={activeVideoIndex}
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={(nextIdx) => setActiveVideoIndex(nextIdx)}
      />

      <CinematicMontageModal
        open={cinematicOpen}
        videos={VIDEO_MEMORIES}
        onClose={() => setCinematicOpen(false)}
      />
    </div>
  );
}
