import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, Video } from 'lucide-react';
import type { AlbumCollection, MemoryItem } from '../../types/celebration';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { useAudioPlayer } from '../../context/AudioContext';
import { PAPER_SPRING } from '../../modules/scrapbook/scrapbookMotion';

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

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 110 : -110,
    opacity: 0,
    scale: 0.92,
    rotateY: direction > 0 ? -10 : 10,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotateY: 0,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -110 : 110,
    opacity: 0,
    scale: 0.92,
    rotateY: direction > 0 ? 10 : -10,
  }),
};

export function AutoAlbumSlider({ album, onOpenPhoto }: AutoAlbumSliderProps) {
  const { prefersReducedMotion } = useDeviceProfile();
  const { playSfx } = useAudioPlayer();

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  const thumbRibbonRef = useRef<HTMLDivElement | null>(null);

  // Reset slide cleanly when album prop changes (e.g. in AlbumCarouselShowcase)
  useEffect(() => {
    setIndex(0);
    setDirection(1);
    setShowGrid(false);
    setShowVideo(false);
  }, [album.id]);

  const count = album.photos.length;
  const safeIndex = count > 0 ? index % count : 0;
  const activePhoto = album.photos[safeIndex] ?? album.photos[0];
  const prevPhoto = count > 1 ? album.photos[(safeIndex - 1 + count) % count] : null;
  const nextPhoto = count > 1 ? album.photos[(safeIndex + 1) % count] : null;
  const memoryItems = useMemo(() => toMemoryItems(album), [album]);

  const isAutoActive = playing && !hovered && !showGrid && !showVideo && !prefersReducedMotion && count > 1;

  const go = useCallback(
    (delta: number, withSfx = false) => {
      if (count <= 1) return;
      if (withSfx) playSfx('pageflip');
      setDirection(delta >= 0 ? 1 : -1);
      setIndex((curr) => (curr + delta + count) % count);
    },
    [count, playSfx],
  );

  useEffect(() => {
    if (!isAutoActive) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((curr) => (curr + 1) % count);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoActive, count]);

  // Keep active thumbnail smoothly centered in the horizontal ribbon
  useEffect(() => {
    const ribbon = thumbRibbonRef.current;
    if (!ribbon) return;
    const activeThumb = ribbon.children[safeIndex] as HTMLElement | undefined;
    if (!activeThumb) return;
    const targetLeft = activeThumb.offsetLeft - ribbon.clientWidth / 2 + activeThumb.clientWidth / 2;
    ribbon.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [safeIndex]);

  if (count === 0) return null;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1, true);
        else if (e.key === 'ArrowLeft') go(-1, true);
      }}
      tabIndex={0}
      aria-label={`Carousel album ${album.title}, ${count} foto`}
      className="overflow-hidden rounded-3xl border border-paper-border bg-paper text-ink shadow-paper focus-visible:outline-gold-light"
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
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            aria-label={playing ? `Jeda carousel ${album.title}` : `Putar carousel ${album.title}`}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper-border bg-paper-aged text-ink hover:bg-paper-border/60"
          >
            {playing && !hovered ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Directional 3D Coverflow Stage OR Optional Video Player */}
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
        <div className="relative overflow-hidden bg-[#181415] [perspective:1200px]">
          {/* Peeking Previous & Next Photo Cards (Carousel Depth Cue) */}
          {prevPhoto && (
            <button
              type="button"
              onClick={() => go(-1, true)}
              aria-label={`Geser ke foto sebelumnya: ${prevPhoto.title}`}
              className="hidden sm:block absolute left-2 top-1/2 z-10 h-[72%] w-[20%] -translate-y-1/2 overflow-hidden rounded-xl border border-white/15 opacity-45 transition-opacity hover:opacity-75"
            >
              <img src={prevPhoto.thumb} alt="" aria-hidden="true" className="h-full w-full object-cover" />
            </button>
          )}
          {nextPhoto && (
            <button
              type="button"
              onClick={() => go(1, true)}
              aria-label={`Geser ke foto berikutnya: ${nextPhoto.title}`}
              className="hidden sm:block absolute right-2 top-1/2 z-10 h-[72%] w-[20%] -translate-y-1/2 overflow-hidden rounded-xl border border-white/15 opacity-45 transition-opacity hover:opacity-75"
            >
              <img src={nextPhoto.thumb} alt="" aria-hidden="true" className="h-full w-full object-cover" />
            </button>
          )}

          {/* Active Directional Slide */}
          <div className="relative mx-auto aspect-[4/3] sm:aspect-[16/10] w-full sm:w-[82%] overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.button
                key={activePhoto.id}
                type="button"
                custom={direction}
                variants={prefersReducedMotion ? undefined : slideVariants}
                initial={prefersReducedMotion ? { opacity: 0.4 } : 'enter'}
                animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                transition={prefersReducedMotion ? { duration: 0.15 } : PAPER_SPRING}
                onClick={() => onOpenPhoto(memoryItems, safeIndex)}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -50 || info.velocity.x < -300) go(1, true);
                  else if (info.offset.x > 50 || info.velocity.x > 300) go(-1, true);
                }}
                aria-label={`Perbesar foto ${activePhoto.title}`}
                className="relative block h-full w-full overflow-hidden bg-[#181415] sm:rounded-xl sm:my-2 sm:h-[calc(100%-1rem)] shadow-2xl"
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
                  loading="eager"
                  className="relative z-10 h-full w-full object-contain pointer-events-none"
                />
              </motion.button>
            </AnimatePresence>
          </div>

          {/* Prev / Next Overlay Buttons */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1, true)}
                aria-label={`Foto sebelumnya di ${album.title}`}
                className="absolute left-2.5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-paper hover:bg-black/85"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1, true)}
                aria-label={`Foto berikutnya di ${album.title}`}
                className="absolute right-2.5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-paper hover:bg-black/85"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Bottom Counter & Active Caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-black/85 to-transparent px-4 pt-8 pb-3 text-paper">
            <span className="truncate text-xs font-medium">{activePhoto.title}</span>
            <span className="shrink-0 rounded-full bg-black/65 px-2.5 py-0.5 font-mono text-[11px] tabular-nums">
              {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>

          {/* Gold Auto-Play Slide Timer Bar */}
          {isAutoActive && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1 bg-white/15">
              <motion.div
                key={`timer-${album.id}-${safeIndex}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gold-light"
              />
            </div>
          )}
        </div>
      )}

      {/* Thumbnail Ribbon + Expand All Toggle */}
      <div className="px-4 py-3 sm:px-5">
        <div ref={thumbRibbonRef} className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {album.photos.map((p, i) => {
            const active = i === safeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setShowVideo(false);
                  setDirection(i >= safeIndex ? 1 : -1);
                  setIndex(i);
                }}
                aria-label={`Pilih slide ${i + 1} di ${album.title}`}
                className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  active ? 'border-crimson scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={p.thumb} alt="" aria-hidden="true" loading="lazy" className="h-full w-full object-cover" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          aria-expanded={showGrid}
          className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-paper-border bg-paper-aged/70 px-3 py-2 text-xs font-semibold text-ink hover:bg-paper-aged"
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
