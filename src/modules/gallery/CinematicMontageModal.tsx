import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { VideoMemoryItem } from '../../data/videos';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { EDITORIAL_EASE } from '../scrapbook/scrapbookMotion';

export type MontageStyleId = 'cinema' | 'super8' | 'dreamy' | 'story';

interface MontageStyleConfig {
  id: MontageStyleId;
  label: string;
  filter: string;
  bgClass: string;
  accentClass: string;
  transitionOverlay: string;
  captionFont: string;
}

const MONTAGE_STYLES: MontageStyleConfig[] = [
  {
    id: 'cinema',
    label: 'Cinema Film',
    filter: 'contrast(1.06) saturate(1.08) brightness(0.96)',
    bgClass: 'bg-[#090608]',
    accentClass: 'text-gold-light',
    transitionOverlay: 'from-transparent via-[#E8C574]/35 to-transparent',
    captionFont: 'font-serif',
  },
  {
    id: 'super8',
    label: 'Super-8 Retro',
    filter: 'sepia(0.28) contrast(1.08) saturate(1.12) brightness(0.95)',
    bgClass: 'bg-[#120C08]',
    accentClass: 'text-[#F2C97D]',
    transitionOverlay: 'from-transparent via-[#F7D7A2]/40 to-transparent',
    captionFont: 'font-mono',
  },
  {
    id: 'dreamy',
    label: 'Dreamy Romance',
    filter: 'brightness(1.05) contrast(0.94) saturate(1.1) hue-rotate(-5deg)',
    bgClass: 'bg-[#180C13]',
    accentClass: 'text-[#FFD1E3]',
    transitionOverlay: 'from-transparent via-[#FFB8D2]/38 to-transparent',
    captionFont: 'font-hand',
  },
  {
    id: 'story',
    label: 'Story Recap',
    filter: 'contrast(1.03) saturate(1.06)',
    bgClass: 'bg-[#0C080B]',
    accentClass: 'text-gold-light',
    transitionOverlay: 'from-transparent via-white/25 to-transparent',
    captionFont: 'font-sans',
  },
];

const HIGHLIGHT_SECONDS = 7;

type Phase = 'intro' | 'playing' | 'credits';

interface CinematicMontageModalProps {
  open: boolean;
  videos: VideoMemoryItem[];
  onClose: () => void;
}

export function CinematicMontageModal({
  open,
  videos,
  onClose,
}: CinematicMontageModalProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [phase, setPhase] = useState<Phase>('intro');
  const [clipIndex, setClipIndex] = useState(0);
  const [styleId, setStyleId] = useState<MontageStyleId>('cinema');
  const [paused, setPaused] = useState(false);
  const [highlightMode, setHighlightMode] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [clipProgress, setClipProgress] = useState(0);
  const [showTitleCard, setShowTitleCard] = useState(true);
  const [flashKey, setFlashKey] = useState(0);

  const activeStyle = useMemo(
    () => MONTAGE_STYLES.find((s) => s.id === styleId) ?? MONTAGE_STYLES[0],
    [styleId],
  );
  const activeClip = videos[clipIndex] ?? videos[0];

  // Reset state cleanly whenever modal opens (background music stays playing continuously)
  useEffect(() => {
    if (!open) return;
    setPhase(prefersReducedMotion ? 'playing' : 'intro');
    setClipIndex(0);
    setPaused(false);
    setClipProgress(0);
    setShowTitleCard(true);
    setFlashKey((k) => k + 1);
  }, [open, prefersReducedMotion]);

  // Auto-advance from intro title card after 2.6s
  useEffect(() => {
    if (!open || phase !== 'intro' || paused) return;
    const t = window.setTimeout(() => {
      setPhase('playing');
      setFlashKey((k) => k + 1);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [open, phase, paused]);

  // Brief chapter overlay per clip
  useEffect(() => {
    if (!open || phase !== 'playing') return;
    setClipProgress(0);
    setShowTitleCard(true);
    setFlashKey((k) => k + 1);
    const t = window.setTimeout(() => setShowTitleCard(false), 2200);
    return () => window.clearTimeout(t);
  }, [open, phase, clipIndex]);

  const advanceNext = useCallback(() => {
    if (clipIndex < videos.length - 1) {
      setClipIndex((i) => i + 1);
    } else {
      playSfx('chime');
      setPhase('credits');
    }
  }, [clipIndex, videos.length, playSfx]);

  const advancePrev = useCallback(() => {
    if (phase === 'credits') {
      setPhase('playing');
      setClipIndex(videos.length - 1);
      return;
    }
    if (clipIndex > 0) {
      setClipIndex((i) => i - 1);
    } else {
      setClipIndex(0);
    }
  }, [clipIndex, phase, videos.length]);

  const togglePlayPause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      const v = videoRef.current;
      if (v) {
        if (next) v.pause();
        else void v.play();
      }
      return next;
    });
  }, []);

  const handleRestart = () => {
    playSfx('pageflip');
    setClipIndex(0);
    setClipProgress(0);
    setPaused(false);
    setPhase('intro');
  };

  // Keyboard controls
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'ArrowRight') {
        if (phase === 'intro') setPhase('playing');
        else advanceNext();
      } else if (e.key === 'ArrowLeft') {
        advancePrev();
      } else if (e.key.toLowerCase() === 'm') {
        setVideoMuted((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, togglePlayPause, phase, advanceNext, advancePrev]);

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    const dur = highlightMode
      ? Math.min(v.duration || HIGHLIGHT_SECONDS, HIGHLIGHT_SECONDS)
      : v.duration || activeClip?.durationSeconds || 1;
    const pct = Math.min(1, v.currentTime / Math.max(0.5, dur));
    setClipProgress(pct);

    if (highlightMode && v.currentTime >= HIGHLIGHT_SECONDS) {
      advanceNext();
    }
  };

  const dreamPetals = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: `${6 + i * 9.5}%`,
        delay: (i % 5) * 0.9,
        duration: 6 + (i % 4) * 1.4,
      })),
    [],
  );

  return (
    <AnimatePresence>
      {open && activeClip && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Film Sinematik Denny dan Rima"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={`fixed inset-0 z-[110] flex flex-col overflow-hidden text-paper ${activeStyle.bgClass}`}
        >
          {/* TOP BAR: Segmented Progress Across All 14 Videos + Style Switcher */}
          <div className="relative z-40 bg-gradient-to-b from-black/85 via-black/55 to-transparent px-3 pt-safe pb-3 sm:px-6">
            {/* Segmented Film Timeline */}
            <div className="flex items-center gap-1" aria-label="Progres film">
              {videos.map((v, i) => {
                const fill =
                  phase === 'credits' || i < clipIndex
                    ? 1
                    : phase === 'playing' && i === clipIndex
                      ? clipProgress
                      : 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setPhase('playing');
                      setClipIndex(i);
                      setPaused(false);
                    }}
                    aria-label={`Lompat ke ${v.sceneNumber}: ${v.title}`}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20 hover:bg-white/35 transition-colors"
                  >
                    <div
                      className="h-full rounded-full bg-gold-light transition-all duration-150"
                      style={{ width: `${Math.round(fill * 100)}%` }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Header Row */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Film className={`h-4 w-4 shrink-0 ${activeStyle.accentClass}`} aria-hidden="true" />
                <span className="truncate font-serif text-sm sm:text-base font-bold">
                  Denara Film · {activeStyle.label}
                </span>
                <span className="hidden sm:inline rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-paper/80 tabular-nums">
                  {phase === 'playing'
                    ? `${String(clipIndex + 1).padStart(2, '0')} / ${videos.length}`
                    : phase === 'intro'
                      ? 'PROLOG'
                      : 'END'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Style Pills (Horizontal scroll on very small screens) */}
                <div className="no-scrollbar flex max-w-[58vw] items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/50 p-1 sm:max-w-none">
                  {MONTAGE_STYLES.map((st) => {
                    const selected = st.id === styleId;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setStyleId(st.id);
                          setFlashKey((k) => k + 1);
                        }}
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                          selected
                            ? 'bg-gold-light text-ink'
                            : 'text-paper/80 hover:text-paper'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup film sinematik"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-paper hover:bg-crimson"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* CENTER CINEMATIC STAGE */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {/* Soft Cinema Letterbox Bars (Cinema Film style) */}
            {styleId === 'cinema' && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-30 h-5 sm:h-8 bg-black/95"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-5 sm:h-8 bg-black/95"
                />
              </>
            )}

            {/* Super-8 Projector Gate Frame Overlay */}
            {styleId === 'super8' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 sm:inset-6 z-30 rounded-[28px] border-2 border-[#E8C574]/40 shadow-[inset_0_0_80px_rgba(0,0,0,0.65)]"
              />
            )}

            {/* Dreamy Romance Floating Petals */}
            {styleId === 'dreamy' && !prefersReducedMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-25 overflow-hidden">
                {dreamPetals.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ y: '-10%', opacity: 0 }}
                    animate={{ y: '110%', opacity: [0, 0.55, 0] }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ left: p.left }}
                    className="absolute h-2.5 w-2.5 rounded-full bg-[#FFD1E3]/70 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* Warm Light-Leak Sweep on Clip Transition */}
            {!prefersReducedMotion && flashKey > 0 && (
              <motion.div
                key={flashKey}
                initial={{ opacity: 0.5, x: '-25%' }}
                animate={{ opacity: 0, x: '30%' }}
                transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-30 bg-gradient-to-r ${activeStyle.transitionOverlay}`}
              />
            )}

            {/* PHASE 1: OPENING TITLE CARD */}
            <AnimatePresence mode="wait">
              {phase === 'intro' && (
                <motion.div
                  key="montage-intro"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                  onClick={() => setPhase('playing')}
                  className="relative z-20 flex max-w-xl cursor-pointer flex-col items-center px-6 text-center"
                >
                  <p className={`font-mono text-[11px] font-bold uppercase tracking-[0.28em] ${activeStyle.accentClass}`}>
                    A Denara Original Film
                  </p>
                  <h2 className="mt-4 font-serif text-[clamp(2.2rem,6vw,4.2rem)] font-bold leading-tight text-paper">
                    Denny &amp; Rima
                  </h2>
                  <p className="mt-2 font-hand text-2xl sm:text-3xl text-gold-light">
                    22nd Birthday, Wisuda S.Kep. &amp; Anniversary
                  </p>
                  <p className="mt-5 font-mono text-[11px] text-paper/65">
                    {videos.length} klip kenangan · Ketuk layar untuk mulai sekarang
                  </p>
                </motion.div>
              )}

              {/* PHASE 2: ACTIVE CONTINUOUS VIDEO PLAYBACK */}
              {phase === 'playing' && (
                <motion.div
                  key={`${activeClip.id}-${styleId}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0.4 }
                      : styleId === 'story'
                        ? { opacity: 0, x: 36 }
                        : { opacity: 0, scale: 1.05 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : styleId === 'story'
                        ? { opacity: 0, x: -36 }
                        : { opacity: 0, scale: 0.97 }
                  }
                  transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                  onClick={togglePlayPause}
                  className="relative flex h-full w-full items-center justify-center cursor-pointer"
                >
                  {/* Ambient Backdrop Glow */}
                  <img
                    src={activeClip.posterUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
                  />

                  <video
                    ref={videoRef}
                    src={activeClip.videoUrl}
                    poster={activeClip.posterUrl}
                    autoPlay={!paused}
                    playsInline
                    muted={videoMuted}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={advanceNext}
                    style={{ filter: activeStyle.filter }}
                    className="relative z-10 max-h-[82dvh] max-w-full rounded-lg object-contain shadow-2xl"
                  />

                  {/* Subtle Vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-15 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(0,0,0,0.52)_100%)]"
                  />

                  {/* Super-8 Date Stamp */}
                  {styleId === 'super8' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-10 right-8 z-20 font-mono text-xs font-bold tracking-widest text-[#FFB969]/85"
                    >
                      06.01 · DENARA 8MM
                    </div>
                  )}

                  {/* Animated Chapter / Caption Overlay */}
                  <AnimatePresence>
                    {(showTitleCard || styleId === 'story' || styleId === 'dreamy') && (
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                        className={`pointer-events-none absolute inset-x-4 bottom-10 z-25 mx-auto max-w-lg ${
                          styleId === 'story' ? 'text-left' : 'text-center'
                        }`}
                      >
                        <div className="inline-block rounded-2xl bg-black/50 px-4 py-2.5 backdrop-blur-sm border border-white/10">
                          <p className={`font-mono text-[10px] font-bold uppercase tracking-widest ${activeStyle.accentClass}`}>
                            {activeClip.sceneNumber} / {activeClip.date}
                          </p>
                          <p className={`mt-0.5 text-lg sm:text-2xl font-bold text-paper ${activeStyle.captionFont}`}>
                            {styleId === 'dreamy' ? activeClip.handwrittenNote : activeClip.title}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Center Paused Indicator */}
                  {paused && (
                    <div className="pointer-events-none absolute z-30 flex h-16 w-16 items-center justify-center rounded-full border border-gold-light/70 bg-black/60 text-paper backdrop-blur-sm">
                      <Play className="h-7 w-7 fill-current translate-x-[2px]" aria-hidden="true" />
                    </div>
                  )}
                </motion.div>
              )}

              {/* PHASE 3: ROLLING END CREDITS */}
              {phase === 'credits' && (
                <motion.div
                  key="montage-credits"
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                  className="relative z-20 flex max-w-md flex-col items-center px-6 text-center"
                >
                  <Sparkles className={`h-7 w-7 ${activeStyle.accentClass}`} aria-hidden="true" />
                  <p className={`mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.25em] ${activeStyle.accentClass}`}>
                    The End · Bismillah 2029/2030
                  </p>
                  <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-paper">
                    Terima Kasih Sudah Menemani Aku
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-paper/80">
                    Dari {videos.length} rekaman kecil ini, masih ada ribuan cerita lain yang mau
                    aku tulis bareng kamu, Rima Maharani, S.Kep.
                  </p>
                  <p className="mt-4 font-hand text-2xl text-gold-light">
                    Selalu sayang kamu, Denny
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gold-light px-6 py-2.5 text-sm font-bold text-ink shadow-md"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Putar Ulang Film</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-white/20"
                    >
                      <span>Kembali ke Galeri</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM CONTROLS BAR */}
          <div className="relative z-40 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-4 pt-3 pb-safe sm:px-6">
            {/* Playback Transport */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={advancePrev}
                aria-label="Klip sebelumnya"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-paper hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (phase === 'intro') setPhase('playing');
                  else if (phase === 'credits') handleRestart();
                  else togglePlayPause();
                }}
                aria-label={paused ? 'Lanjutkan film' : 'Jeda film'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-light text-ink shadow-md"
              >
                {paused ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={advanceNext}
                aria-label="Klip berikutnya"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-paper hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Mode Toggles: Highlight vs Full Clip & Video Audio vs Soundtrack BGM */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHighlightMode((v) => !v)}
                aria-pressed={highlightMode}
                className={`min-h-[38px] rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                  highlightMode
                    ? 'border-gold-light bg-gold-light/20 text-gold-light'
                    : 'border-white/20 bg-black/45 text-paper/80'
                }`}
              >
                {highlightMode ? 'Mode Recap (7 dtk/klip)' : 'Mode Penuh'}
              </button>

              <button
                type="button"
                onClick={() => setVideoMuted((v) => !v)}
                aria-pressed={!videoMuted}
                aria-label={videoMuted ? 'Nyalakan suara video' : 'Bisukan suara video'}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-semibold transition-colors ${
                  videoMuted
                    ? 'border-white/20 bg-black/45 text-paper/85 hover:bg-black/75'
                    : 'border-gold-light bg-gold-light/20 text-gold-light hover:bg-gold-light/30'
                }`}
              >
                {videoMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Video Mute</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Suara Video ON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
