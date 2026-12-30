import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  Ticket,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { VideoMemoryItem } from '../../data/videos';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { EDITORIAL_EASE } from '../scrapbook/scrapbookMotion';

interface PrivateTheaterModalProps {
  videos: VideoMemoryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

type FilmFilterId = 'original' | 'kodak' | 'dreamy';

const FILM_FILTERS: { id: FilmFilterId; label: string; css: string }[] = [
  { id: 'original', label: 'Original', css: 'none' },
  {
    id: 'kodak',
    label: 'Kodak Warm',
    css: 'contrast(1.06) saturate(1.12) sepia(0.18) brightness(0.98)',
  },
  {
    id: 'dreamy',
    label: 'Soft Dreamy',
    css: 'brightness(1.05) contrast(0.94) saturate(1.08) hue-rotate(-4deg)',
  },
];

const LIKES_KEY = 'denny-rima-video-hearts-v1';

function readVideoLikes(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LIKES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatTimecode(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const f = Math.floor((sec % 1) * 30);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
}

export function PrivateTheaterModal({
  videos,
  activeIndex,
  onClose,
  onNavigate,
}: PrivateTheaterModalProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [filterId, setFilterId] = useState<FilmFilterId>('original');
  const [showHud, setShowHud] = useState(false);
  const [showSlate, setShowSlate] = useState(true);
  const [lightLeakKey, setLightLeakKey] = useState(0);
  const [hearts, setHearts] = useState<Record<string, number>>(readVideoLikes);
  const [tapBurst, setTapBurst] = useState<{ id: number; x: number; y: number } | null>(null);

  const isOpen = activeIndex !== null && videos[activeIndex] !== undefined;
  const active = isOpen && activeIndex !== null ? videos[activeIndex] : null;
  const activeFilter = FILM_FILTERS.find((f) => f.id === filterId) ?? FILM_FILTERS[0];

  // Reset stage state + show Remotion-style Scene Slate briefly on clip change
  useEffect(() => {
    if (!active) return;
    setCurrentTime(0);
    setDuration(active.durationSeconds || 0);
    setPaused(false);
    setLightLeakKey((k) => k + 1);
    setShowSlate(!prefersReducedMotion);

    const t = window.setTimeout(() => setShowSlate(false), 1150);
    return () => window.clearTimeout(t);
  }, [active, prefersReducedMotion]);

  const togglePlayPause = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }, []);

  const addHeart = useCallback(
    (burstCoords?: { x: number; y: number }) => {
      if (!active) return;
      playSfx('chime');
      if (burstCoords) {
        const id = Date.now();
        setTapBurst({ id, ...burstCoords });
        window.setTimeout(() => {
          setTapBurst((prev) => (prev?.id === id ? null : prev));
        }, 700);
      }
      setHearts((prev) => {
        const next = { ...prev, [active.id]: (prev[active.id] ?? 0) + 1 };
        try {
          localStorage.setItem(LIKES_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [active, playSfx],
  );

  // Keyboard controls
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        playSfx('pageflip');
        onNavigate((activeIndex + 1) % videos.length);
      } else if (e.key === 'ArrowLeft') {
        playSfx('pageflip');
        onNavigate((activeIndex - 1 + videos.length) % videos.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, videos.length, onClose, onNavigate, playSfx, togglePlayPause]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastTapRef.current < 270) {
      const rect = e.currentTarget.getBoundingClientRect();
      addHeart({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    togglePlayPause();
  };

  return (
    <AnimatePresence>
      {isOpen && active && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Denara Private Screening Theater: ${active.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D070A]/94 p-0 sm:p-4 lg:p-6 backdrop-blur-md"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-[#140B0F] text-paper shadow-2xl sm:h-[90dvh] sm:rounded-3xl sm:border sm:border-gold-light/35 lg:flex-row"
          >
            {/* LEFT / MAIN SCREENING STAGE */}
            <div className="relative flex flex-1 flex-col justify-between overflow-hidden bg-[#0E080B]">
              {/* Top Theater Bar */}
              <div className="relative z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 to-transparent px-4 pt-safe pb-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold-light/45 bg-crimson/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-gold-light">
                    <Ticket className="h-3 w-3" aria-hidden="true" />
                    <span>{active.sceneNumber}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base sm:text-lg font-bold leading-tight text-paper">
                      {active.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-paper/70">
                      {active.date} · {activeIndex + 1}/{videos.length}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowHud((v) => !v)}
                    aria-pressed={showHud}
                    aria-label="Tampilkan atau sembunyikan HUD kamera"
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                      showHud
                        ? 'border-gold-light bg-gold-light text-ink'
                        : 'border-white/20 bg-black/50 text-paper hover:bg-black/75'
                    }`}
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup bioskop privat"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-paper hover:bg-crimson"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Adaptive Video Stage */}
              <div
                onClick={handleStageClick}
                className="relative flex flex-1 items-center justify-center overflow-hidden px-2 py-1 select-none cursor-pointer"
              >
                {/* Warm Ambient Backlight matching current poster */}
                <img
                  src={active.posterUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-2xl"
                />

                {/* Video Element */}
                <video
                  ref={videoRef}
                  key={active.id}
                  src={active.videoUrl}
                  poster={active.posterUrl}
                  autoPlay
                  loop
                  playsInline
                  muted={muted}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || active.durationSeconds)}
                  onPlay={() => setPaused(false)}
                  onPause={() => setPaused(true)}
                  style={{ filter: activeFilter.css }}
                  className="relative z-10 max-h-full max-w-full rounded-xl object-contain shadow-2xl"
                />

                {/* Optional Vintage Camcorder Viewfinder HUD */}
                {showHud && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 z-20 flex flex-col justify-between font-mono text-[11px] text-gold-light/90"
                  >
                    <div className="flex items-start justify-between">
                      <span className="border-l-2 border-t-2 border-gold-light/70 pl-2 pt-1 flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full bg-crimson ${paused ? '' : 'animate-pulse'}`} />
                        <span>{paused ? 'PAUSE' : 'PLAY'}</span>
                      </span>
                      <span className="border-r-2 border-t-2 border-gold-light/70 pr-2 pt-1">
                        DENARA CAM 400
                      </span>
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="border-b-2 border-l-2 border-gold-light/70 pb-1 pl-2 tabular-nums">
                        TC {formatTimecode(currentTime)}
                      </span>
                      <span className="border-b-2 border-r-2 border-gold-light/70 pb-1 pr-2">
                        06.01 · 22ND
                      </span>
                    </div>
                  </div>
                )}

                {/* One-Shot Warm Golden Light-Leak Flash on Scene Change */}
                {!prefersReducedMotion && lightLeakKey > 0 && (
                  <motion.div
                    key={lightLeakKey}
                    initial={{ opacity: 0.45, x: '-20%' }}
                    animate={{ opacity: 0, x: '25%' }}
                    transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-transparent via-gold-light/40 to-transparent"
                  />
                )}

                {/* Remotion-Style Brief Scene Slate Overlay */}
                <AnimatePresence>
                  {showSlate && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="pointer-events-none absolute inset-x-6 bottom-12 z-25 mx-auto max-w-sm rounded-2xl border border-gold-light/45 bg-black/70 px-4 py-3 text-center backdrop-blur-sm"
                    >
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold-light">
                        {active.sceneNumber} / {active.date}
                      </p>
                      <p className="mt-0.5 font-serif text-xl font-bold text-paper">
                        {active.title}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Paused Center Indicator */}
                {paused && (
                  <div className="pointer-events-none absolute z-20 flex h-16 w-16 items-center justify-center rounded-full border border-gold-light/70 bg-black/60 text-paper backdrop-blur-sm">
                    <Play className="h-7 w-7 fill-current translate-x-[2px]" aria-hidden="true" />
                  </div>
                )}

                {/* Double-Tap Heart Burst */}
                {tapBurst && (
                  <motion.div
                    key={tapBurst.id}
                    initial={{ opacity: 1, scale: 0.4, y: 0 }}
                    animate={{ opacity: 0, scale: 1.45, y: -42 }}
                    transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                    style={{ left: tapBurst.x - 28, top: tapBurst.y - 28 }}
                    className="pointer-events-none absolute z-30"
                  >
                    <Heart className="h-14 w-14 fill-crimson text-gold-light drop-shadow-lg" />
                  </motion.div>
                )}

                {/* Prev / Next Overlay Arrows */}
                {videos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('pageflip');
                        onNavigate((activeIndex - 1 + videos.length) % videos.length);
                      }}
                      aria-label="Video sebelumnya"
                      className="absolute left-2 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-paper hover:bg-black/80"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('pageflip');
                        onNavigate((activeIndex + 1) % videos.length);
                      }}
                      aria-label="Video berikutnya"
                      className="absolute right-2 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-paper hover:bg-black/80"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {/* Bottom Gold Scrubber, Filters & Controls */}
              <div className="relative z-30 bg-gradient-to-t from-black/90 via-black/75 to-transparent px-4 pt-3 pb-safe space-y-2.5">
                {/* Timeline Scrubber */}
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] text-paper/80 tabular-nums">
                    {formatSec(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, duration)}
                    step={0.1}
                    value={Math.min(duration || 1, currentTime)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (videoRef.current) videoRef.current.currentTime = val;
                      setCurrentTime(val);
                    }}
                    aria-label="Geser waktu video"
                    className="h-1.5 w-full cursor-pointer accent-gold-light"
                  />
                  <span className="font-mono text-[10px] text-paper/80 tabular-nums">
                    {formatSec(duration)}
                  </span>
                </div>

                {/* Actions + Look Filters */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      aria-label={paused ? 'Putar video' : 'Jeda video'}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-light text-ink"
                    >
                      {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((v) => !v)}
                      aria-pressed={!muted}
                      aria-label={muted ? 'Nyalakan suara video' : 'Bisukan suara video'}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                        muted
                          ? 'border-white/20 bg-black/50 text-paper/85 hover:bg-black/80'
                          : 'border-gold-light bg-gold-light/20 text-gold-light hover:bg-gold-light/30'
                      }`}
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      <span>{muted ? 'Video Mute' : 'Suara Video'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addHeart()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-crimson px-3.5 text-xs font-semibold text-paper hover:bg-crimson-bright"
                    >
                      <Heart className="h-3.5 w-3.5 fill-paper" aria-hidden="true" />
                      <span>{(hearts[active.id] ?? 0) + 1}</span>
                    </button>
                  </div>

                  {/* 3 GPU Film Filters */}
                  <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/55 p-1">
                    {FILM_FILTERS.map((f) => {
                      const sel = filterId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFilterId(f.id)}
                          className={`min-h-[30px] rounded-full px-2.5 text-[10px] font-semibold transition-colors ${
                            sel ? 'bg-gold-light text-ink' : 'text-paper/80 hover:text-paper'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT / BOTTOM PERFORATED PLAYBILL TICKET LIST */}
            <aside className="flex max-h-[26dvh] shrink-0 flex-col border-t border-gold-light/25 bg-[#1B0F14] lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
              <div className="hidden border-b border-gold-light/20 px-4 py-3.5 lg:block">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold-light">
                  Denara Playbill · {videos.length} Adegan
                </p>
                <p className="mt-1 font-hand text-xl text-paper">{active.handwrittenNote}</p>
                <p className="mt-1 text-xs leading-relaxed text-paper/75">{active.story}</p>
                <p className="mt-2 inline-block rounded-full bg-gold-light/15 px-2.5 py-0.5 text-[10px] font-medium text-gold-light">
                  {muted ? 'Musik latar tetap diputar · Video mute' : 'Suara video aktif'}
                </p>
              </div>

              {/* Ticket Ribbon (Horizontal on iPhone, Vertical List on Desktop) */}
              <div className="no-scrollbar flex flex-row gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
                {videos.map((v, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        playSfx('pageflip');
                        onNavigate(idx);
                      }}
                      className={`flex shrink-0 items-center gap-2.5 rounded-xl border p-2 text-left transition-colors w-[210px] lg:w-full ${
                        selected
                          ? 'border-gold-light bg-gold-light/15 text-paper'
                          : 'border-white/10 bg-black/25 text-paper/80 hover:border-white/25 hover:bg-white/5'
                      }`}
                    >
                      <img
                        src={v.posterUrl}
                        alt=""
                        aria-hidden="true"
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-gold-light">
                          <span>{v.sceneNumber}</span>
                          <span className="tabular-nums">{v.durationLabel}</span>
                        </div>
                        <p className="truncate font-serif text-sm font-bold leading-tight">
                          {v.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
