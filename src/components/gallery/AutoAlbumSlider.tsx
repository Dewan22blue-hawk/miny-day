import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, Video } from 'lucide-react';
import type { AlbumCollection, MemoryItem } from '../../types/celebration';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';

interface AutoAlbumSliderProps {
  album: AlbumCollection;
  onOpenPhoto: (items: MemoryItem[], index: number) => void;
}

const SLIDE_INTERVAL_MS = 3800;

function toMemoryItems(album: AlbumCollection): MemoryItem[] {
  return album.photos.map((p, idx) => ({
    id: p.id,
    title: p.title,
    date: p.date,
    chapter: p.chapter,
    story: p.story,
    photoUrl: p.url,
    aspectRatio: p.aspectRatio,
    museumWing: p.chapter,
    museumSlot: idx % 4,
    accentTone: album.accentTone,
  }));
}

export function AutoAlbumSlider({ album, onOpenPhoto }: AutoAlbumSliderProps) {
  const { prefersReducedMotion } = useDeviceProfile();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  const count = album.photos.length;
  const activePhoto = album.photos[index] ?? album.photos[0];
  const memoryItems = toMemoryItems(album);

  useEffect(() => {
    if (!playing || hovered || showGrid || showVideo || prefersReducedMotion || count <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % count);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, hovered, showGrid, showVideo, prefersReducedMotion, count]);

  if (count === 0) return null;

  const go = (delta: number) => {
    setIndex((curr) => (curr + delta + count) % count);
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="overflow-hidden rounded-3xl border border-paper/20 bg-paper text-ink shadow-paper"
    >
      {/* Album Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-border px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: album.accentTone }}
              aria-hidden="true"
            />
            <h3 className="truncate font-serif text-xl sm:text-2xl font-bold text-ink">
              {album.title}
            </h3>
            <span className="shrink-0 rounded-full bg-paper-aged px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
              {count} foto
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-muted">{album.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5">
          {album.videoUrl && (
            <button
              type="button"
              onClick={() => setShowVideo((v) => !v)}
              aria-pressed={showVideo}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                showVideo ? 'bg-crimson text-paper' : 'bg-paper-aged text-ink hover:bg-paper-border/60'
              }`}
            >
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showVideo ? 'Lihat Foto' : 'Video Klip'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? `Jeda slider ${album.title}` : `Putar slider ${album.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-aged text-ink hover:bg-paper-border/60"
          >
            {playing && !hovered ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Auto-Slider Stage OR Optional Video Player */}
      {showVideo && album.videoUrl ? (
        <div className="bg-ink p-3 sm:p-4">
          <video
            src={album.videoUrl}
            controls
            playsInline
            preload="metadata"
            className="mx-auto max-h-[380px] w-full rounded-xl bg-black object-contain"
          />
          <p className="mt-2 text-center text-xs text-paper/80">
            Momen video Pantai Watukarung (terkompresi ringan untuk iPhone &amp; mobile).
          </p>
        </div>
      ) : (
        <div className="relative bg-ink">
          <AnimatePresence mode="wait">
            <motion.button
              key={activePhoto.id}
              type="button"
              onClick={() => onOpenPhoto(memoryItems, index)}
              initial={{ opacity: 0.2, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.2 }}
              transition={{ duration: 0.45 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50) go(1);
                else if (info.offset.x > 50) go(-1);
              }}
              aria-label={`Perbesar foto ${activePhoto.title}`}
              className="relative block aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-[#181415]"
            >
              {/* Soft blurred backdrop so portrait & landscape photos both look editorial */}
              <img
                src={activePhoto.thumb}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
              />
              <img
                src={activePhoto.url}
                alt={activePhoto.title}
                loading="lazy"
                className="relative z-10 h-full w-full object-contain"
              />
            </motion.button>
          </AnimatePresence>

          {/* Prev / Next Overlay Buttons */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={`Foto sebelumnya di ${album.title}`}
                className="absolute left-2.5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={`Foto berikutnya di ${album.title}`}
                className="absolute right-2.5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Bottom Counter & Active Strip */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-4 pt-8 pb-3 text-paper">
            <span className="truncate text-xs font-medium">{activePhoto.title}</span>
            <span className="shrink-0 rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[11px] tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}

      {/* Thumbnail Ribbon + Expand All Toggle */}
      <div className="px-4 py-3 sm:px-5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {album.photos.slice(0, 14).map((p, i) => {
            const active = i === index;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setShowVideo(false);
                  setIndex(i);
                }}
                aria-label={`Pilih slide ${i + 1} di ${album.title}`}
                className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  active ? 'border-crimson scale-105' : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img src={p.thumb} alt="" aria-hidden="true" className="h-full w-full object-cover" />
              </button>
            );
          })}
          {count > 14 && (
            <button
              type="button"
              onClick={() => setShowGrid(true)}
              className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-paper-aged px-3 font-mono text-xs font-bold text-ink"
            >
              +{count - 14}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          aria-expanded={showGrid}
          className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-paper-border bg-paper-aged/70 px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-aged"
        >
          <span>{showGrid ? 'Tutup Grid Album' : `Lihat Semua Foto ${album.title} (${count})`}</span>
          {showGrid ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showGrid && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {album.photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onOpenPhoto(memoryItems, i)}
                aria-label={`Buka ${p.title}`}
                className="group aspect-square overflow-hidden rounded-xl bg-paper-aged"
              >
                <img
                  src={p.thumb}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
