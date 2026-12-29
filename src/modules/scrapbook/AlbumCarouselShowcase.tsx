import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Images, Play } from 'lucide-react';
import { ALBUM_COLLECTIONS } from '../../data/photoManifest';
import type { MemoryItem } from '../../types/celebration';
import { AutoAlbumSlider } from '../../components/gallery/AutoAlbumSlider';
import { CelebrationCardFrame, HandDrawnTitleAccent } from './CelebrationEffects';
import { SNAP_SPRING } from './scrapbookMotion';

interface AlbumCarouselShowcaseProps {
  onOpenAlbumPhoto: (items: MemoryItem[], index: number) => void;
  onOpenRecap: () => void;
}

export function AlbumCarouselShowcase({
  onOpenAlbumPhoto,
  onOpenRecap,
}: AlbumCarouselShowcaseProps) {
  const [activeAlbumId, setActiveAlbumId] = useState(ALBUM_COLLECTIONS[0]?.id ?? '');

  const activeAlbum = useMemo(
    () => ALBUM_COLLECTIONS.find((a) => a.id === activeAlbumId) ?? ALBUM_COLLECTIONS[0],
    [activeAlbumId],
  );

  const totalPhotos = useMemo(
    () => ALBUM_COLLECTIONS.reduce((sum, a) => sum + a.photos.length, 0),
    [],
  );

  if (!activeAlbum) return null;

  return (
    <section
      id="scrapbook-albums"
      aria-label="Carousel foto-foto album kenangan Denny dan Rima"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 font-hand text-2xl text-gold-light">
            <Images className="h-5 w-5" aria-hidden="true" />
            <span>Auto-Play Album Carousel / {totalPhotos} Foto</span>
          </p>
          <h2 className="mt-0.5 font-serif text-[clamp(1.65rem,4vw,2.35rem)] font-bold leading-tight text-paper">
            Album Kenangan Per Perjalanan
          </h2>
          <HandDrawnTitleAccent color="#E8C574" className="mt-1 w-44 h-2.5" />
        </div>

        <button
          type="button"
          onClick={onOpenRecap}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-gold-light px-4 py-2 text-xs font-bold text-ink shadow-sm active:opacity-85"
        >
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Putar Recap Story</span>
        </button>
      </div>

      {/* Album Selector Ribbon with Shared Layout Pill */}
      <div
        role="tablist"
        aria-label="Pilih koleksi album foto"
        className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1"
      >
        {ALBUM_COLLECTIONS.map((album) => {
          const selected = album.id === activeAlbum.id;
          return (
            <button
              key={album.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveAlbumId(album.id)}
              className={`relative flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selected
                  ? 'text-ink'
                  : 'border border-paper/30 bg-crimson-deep/75 text-paper hover:bg-crimson-deep'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="scrapbook-album-pill"
                  transition={SNAP_SPRING}
                  className="absolute inset-0 rounded-full bg-paper shadow-sm"
                />
              )}
              <span className="relative z-10">{album.title}</span>
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  selected ? 'bg-crimson/12 text-crimson' : 'bg-black/25 text-gold-light'
                }`}
              >
                {album.photos.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Framed Directional 3D Coverflow Carousel */}
      <CelebrationCardFrame theme="all" showBunting>
        <AutoAlbumSlider album={activeAlbum} onOpenPhoto={onOpenAlbumPhoto} />
      </CelebrationCardFrame>
    </section>
  );
}
