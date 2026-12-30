import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Play } from 'lucide-react';
import type { MemoryChapter } from '../../types/celebration';
import type { VideoMemoryItem } from '../../data/videos';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { useAudioPlayer } from '../../context/AudioContext';
import {
  PhotoCornerMount,
  WashiTapeStrip,
} from '../scrapbook/ScrapbookArt';
import { HandDrawnTitleAccent } from '../scrapbook/CelebrationEffects';
import { EDITORIAL_EASE, SNAP_SPRING } from '../scrapbook/scrapbookMotion';

interface LivingPolaroidVideoSectionProps {
  videos: VideoMemoryItem[];
  onSelectVideo: (index: number) => void;
  onPlayAllCinematic?: () => void;
}

const FILTER_TABS: { id: 'all' | MemoryChapter; label: string }[] = [
  { id: 'all', label: 'Semua Adegan' },
  { id: 'anniversary', label: 'Kita Berdua' },
  { id: 'birthday', label: '22nd Moments' },
  { id: 'graduation', label: 'Perjalanan' },
];

const POLAROID_TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1', 'rotate-1'];

function LivingPolaroidCard({
  video,
  tiltClass,
  index,
  onSelect,
}: {
  video: VideoMemoryItem;
  tiltClass: string;
  index: number;
  onSelect: () => void;
}) {
  const { prefersReducedMotion } = useDeviceProfile();
  const { playSfx } = useAudioPlayer();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Only decode/play silent live preview when the Polaroid is actually visible in viewport
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if ((inView && !prefersReducedMotion) || hovered) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, hovered, prefersReducedMotion]);

  const isPortrait = video.orientation === 'portrait';

  return (
    <motion.div
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0.01, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.2), ease: EDITORIAL_EASE }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative transition-transform duration-300 hover:z-20 hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
    >
      {/* Archival Torn Washi Tape */}
      <WashiTapeStrip
        variant={index % 2 === 0 ? 'gold' : 'crimson'}
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-20 -translate-x-1/2 -rotate-1 drop-shadow-sm"
      />

      <button
        type="button"
        onClick={() => {
          playSfx('shutter');
          onSelect();
        }}
        aria-label={`Putar video ${video.sceneNumber}: ${video.title} (${video.durationLabel})`}
        className="paper-grain relative block w-full overflow-hidden rounded-xl border border-paper-border bg-white p-2.5 pb-4 text-left text-ink shadow-polaroid transition-shadow hover:shadow-polaroid-lift focus-visible:outline-gold-light"
      >
        <PhotoCornerMount
          position="tl"
          className="pointer-events-none absolute left-1.5 top-1.5 z-20 h-4 w-4 opacity-80"
        />
        <PhotoCornerMount
          position="tr"
          className="pointer-events-none absolute right-1.5 top-1.5 z-20 h-4 w-4 opacity-80"
        />

        {/* Video Frame (Muted Living Preview + Crisp Poster Fallback) */}
        <div
          className={`relative w-full overflow-hidden rounded-lg bg-[#161213] ${
            isPortrait ? 'aspect-[3/4]' : 'aspect-[4/3]'
          }`}
        >
          <img
            src={video.posterUrl}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />

          <video
            ref={videoRef}
            src={video.videoUrl}
            poster={video.posterUrl}
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Subtle Bottom Readability Gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent"
          />

          {/* Top Left Scene Badge */}
          <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-gold-light backdrop-blur-sm">
            <span>{video.sceneNumber}</span>
          </span>

          {/* Top Right Duration Badge */}
          <span className="absolute right-2 top-2 z-10 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-paper tabular-nums backdrop-blur-sm">
            {video.durationLabel}
          </span>

          {/* Play Cue Centered Gently */}
          <span className="absolute bottom-2.5 right-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-gold-light/70 bg-crimson/90 text-paper shadow-md transition-transform duration-200 group-hover:scale-110">
            <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
          </span>

          {/* Live Label */}
          <span className="absolute bottom-3 left-2.5 z-10 font-mono text-[10px] font-semibold uppercase tracking-wide text-paper/90">
            {inView && videoReady && !prefersReducedMotion ? 'Live' : 'Ketuk Putar'}
          </span>
        </div>

        {/* Handwritten Polaroid Caption */}
        <div className="mt-2.5 px-1">
          <p className="truncate font-hand text-xl font-bold leading-tight text-ink">
            {video.title}
          </p>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span className="truncate text-[11px] text-ink-muted">{video.date}</span>
            <span className="shrink-0 text-[10px] font-semibold text-crimson">
              {isPortrait ? 'Vertikal' : 'Sinema'}
            </span>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

export function LivingPolaroidVideoSection({
  videos,
  onSelectVideo,
  onPlayAllCinematic,
}: LivingPolaroidVideoSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | MemoryChapter>('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return videos;
    return videos.filter((v) => v.chapter === activeFilter);
  }, [activeFilter, videos]);

  return (
    <section
      id="gallery-videos"
      aria-label="Living Polaroids koleksi video kenangan Denny dan Rima"
      className="space-y-6 scroll-mt-8"
    >
      {/* Header & Filter Pills */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-hand text-2xl text-gold-light">
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>Living Polaroids &amp; Private Screening</span>
          </p>
          <h2 className="font-serif text-[clamp(1.65rem,4vw,2.35rem)] font-bold leading-tight text-paper">
            Video Kenangan Kita Berdua ({videos.length})
          </h2>
          <HandDrawnTitleAccent color="#E8C574" className="mt-1 w-44 h-2.5" />
          <p className="mt-1.5 max-w-xl text-xs sm:text-sm text-paper/85">
            Setiap Polaroid hidup bergerak lembut. Ketuk salah satunya untuk membuka bioskop privat,
            atau putar semua {videos.length} video sekaligus dalam mode film sinematik.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          {onPlayAllCinematic && (
            <button
              type="button"
              onClick={onPlayAllCinematic}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold-light px-5 py-2.5 text-xs sm:text-sm font-bold text-ink shadow-paper transition-transform active:scale-95 hover:opacity-95"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Putar Film Sinematik ({videos.length} Video)</span>
            </button>
          )}

          <div
            role="tablist"
            aria-label="Filter video kenangan"
            className="flex flex-wrap gap-1.5"
          >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            const count =
              tab.id === 'all'
                ? videos.length
                : videos.filter((v) => v.chapter === tab.id).length;
            if (tab.id !== 'all' && count === 0) return null;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative min-h-[42px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-ink'
                    : 'border border-paper/30 bg-crimson-deep/75 text-paper hover:bg-crimson-deep'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="video-filter-pill"
                    transition={SNAP_SPRING}
                    className="absolute inset-0 rounded-full bg-paper shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {tab.label} ({count})
                </span>
              </button>
            );
          })}
          </div>
        </div>
      </div>

      {/* Living Polaroids Responsive Grid */}
      <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {filtered.map((video, i) => {
          const originalIdx = videos.findIndex((v) => v.id === video.id);
          return (
            <LivingPolaroidCard
              key={video.id}
              video={video}
              index={i}
              tiltClass={POLAROID_TILTS[i % POLAROID_TILTS.length]}
              onSelect={() => onSelectVideo(originalIdx >= 0 ? originalIdx : 0)}
            />
          );
        })}
      </div>
    </section>
  );
}
