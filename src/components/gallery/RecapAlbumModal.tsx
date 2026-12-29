import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Music2, Pause, Play, X } from 'lucide-react';
import { RECAP_BEST_SLIDES } from '../../data/photoManifest';
import { CHAPTER_LABELS } from '../../data/memories';
import { useAudioPlayer } from '../../context/AudioContext';

interface RecapAlbumModalProps {
  open: boolean;
  onClose: () => void;
}

const STORY_DURATION_MS = 4200;

export function RecapAlbumModal({ open, onClose }: RecapAlbumModalProps) {
  const { currentTrack, isPlaying, togglePlay } = useAudioPlayer();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const slides = RECAP_BEST_SLIDES;
  const active = slides[idx] ?? slides[0];

  useEffect(() => {
    if (!open) {
      setIdx(0);
      setProgress(0);
      setPaused(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setProgress(0);
        setIdx((i) => (i + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft') {
        setProgress(0);
        setIdx((i) => (i - 1 + slides.length) % slides.length);
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, slides.length]);

  useEffect(() => {
    if (!open || paused || slides.length === 0) return;
    let rafId = 0;
    let startTs = performance.now() - progress * STORY_DURATION_MS;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      if (elapsed >= STORY_DURATION_MS) {
        setProgress(0);
        setIdx((curr) => (curr + 1) % slides.length);
        startTs = now;
      } else {
        setProgress(elapsed / STORY_DURATION_MS);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, paused, idx, slides.length]);

  const go = (delta: number) => {
    setProgress(0);
    setIdx((curr) => (curr + delta + slides.length) % slides.length);
  };

  return (
    <AnimatePresence>
      {open && active && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Recap Album Terbaik Denny dan Rima"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-0 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden bg-[#0A080A] text-paper sm:h-[88dvh] sm:rounded-3xl sm:border sm:border-white/15 shadow-2xl"
          >
            {/* Top Story Segmented Progress Bars */}
            <div className="absolute inset-x-0 top-0 z-30 px-3 pt-safe">
              <div className="flex gap-1 pt-2">
                {slides.map((s, i) => (
                  <div key={`${s.id}-${i}`} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-gold-light"
                      style={{
                        width: i < idx ? '100%' : i === idx ? `${Math.round(progress * 100)}%` : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold uppercase text-gold-light">
                    Recap Album Terbaik · {idx + 1}/{slides.length}
                  </p>
                  <p className="truncate text-xs text-paper/85">
                    {CHAPTER_LABELS[active.chapter]}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Lanjutkan recap' : 'Jeda recap'}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup recap album"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Ken Burns Animated Slide Stage */}
            <div className="relative flex-1 overflow-hidden bg-black">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${active.id}-${idx}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative h-full w-full"
                >
                  <img
                    src={active.thumb}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                  />
                  <motion.img
                    src={active.url}
                    alt={active.title}
                    initial={{ scale: 1.0 }}
                    animate={{ scale: 1.08 }}
                    transition={{ duration: STORY_DURATION_MS / 1000, ease: 'linear' }}
                    className="relative z-10 h-full w-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Tap Left / Right Zones for iPhone Stories feel */}
              <button
                type="button"
                aria-label="Slide recap sebelumnya"
                onClick={() => go(-1)}
                className="absolute inset-y-20 left-0 z-20 w-1/3 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Slide recap berikutnya"
                onClick={() => go(1)}
                className="absolute inset-y-20 right-0 z-20 w-1/3 cursor-pointer"
              />

              {/* Visible Prev / Next Arrows */}
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Sebelumnya"
                className="absolute left-3 top-1/2 z-30 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-paper hover:bg-black/75"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Berikutnya"
                className="absolute right-3 top-1/2 z-30 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-paper hover:bg-black/75"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom Caption + Synced Music Pill */}
            <div className="relative z-30 bg-gradient-to-t from-black via-black/95 to-black/75 px-5 pt-4 pb-safe">
              <h3 className="font-serif text-2xl font-bold leading-tight text-paper">
                {active.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-paper/85">
                {active.story}
              </p>

              <div className="mt-3 mb-2 flex items-center justify-between gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                <div className="flex min-w-0 items-center gap-2 text-xs">
                  <Music2 className="h-3.5 w-3.5 shrink-0 text-[#1DB954]" aria-hidden="true" />
                  <span className="truncate font-medium">
                    {currentTrack.title} - {currentTrack.artist}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="shrink-0 rounded-full bg-[#1DB954] px-3 py-1 text-[11px] font-bold text-black"
                >
                  {isPlaying ? 'Jeda' : 'Putar'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
