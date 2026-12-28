import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { CELEBRATION_META } from '../../data/memories';
import { useAudioPlayer } from '../../context/AudioContext';
import { RoseBouquetArt, VintageCameraArt, WaxSealHeart } from './ScrapbookArt';

interface EnvelopeHeroProps {
  opened: boolean;
  onOpen: () => void;
  onScrollToScrapbook: () => void;
}

const PETAL_BURST = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i - 8.5) * 26 + ((i % 3) - 1) * 18,
  y: -140 - (i % 5) * 42,
  rotate: (i % 2 === 0 ? 1 : -1) * (40 + i * 16),
  color: i % 3 === 0 ? '#E8C574' : i % 2 === 0 ? '#FAF6F0' : '#FF8DA8',
}));

export function EnvelopeHero({ opened, onOpen, onScrollToScrapbook }: EnvelopeHeroProps) {
  const { startPlayback, playSfx } = useAudioPlayer();
  const [bursting, setBursting] = useState(false);

  const handleOpen = () => {
    if (opened) {
      onScrollToScrapbook();
      return;
    }
    playSfx('envelope');
    startPlayback();
    setBursting(true);
    onOpen();
    window.setTimeout(() => setBursting(false), 1400);
  };

  return (
    <section
      aria-label="Amplop pembuka perayaan Denny dan Rima"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 sm:py-20"
    >
      {/* Top subtle dedication line */}
      <div className="mb-6 text-center sm:mb-8">
        <p className="font-hand text-2xl sm:text-3xl text-gold-light">
          {CELEBRATION_META.celebrationDate} / Untuk {CELEBRATION_META.currentTitle}
        </p>
        <h1 className="mt-1 font-serif text-[clamp(2rem,6vw,3.75rem)] font-bold leading-tight text-paper">
          Denny &amp; Rima
        </h1>
      </div>

      {/* Main Envelope Stage flanked by Camera & Rose Bouquet */}
      <div className="relative flex w-full max-w-3xl items-center justify-center">
        {/* Left: Vintage Camera */}
        <motion.div
          initial={{ opacity: 0, x: -24, rotate: -10 }}
          animate={{ opacity: 1, x: 0, rotate: -8 }}
          transition={{ duration: 0.7 }}
          className="hidden md:block -mr-6 z-10 select-none"
        >
          <VintageCameraArt className="w-36 h-28 drop-shadow-md" />
        </motion.div>

        {/* Center: Interactive Envelope */}
        <div className="relative z-20 flex flex-col items-center">
          {/* Confetti / Petal Burst on Open */}
          <AnimatePresence>
            {bursting && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {PETAL_BURST.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                    animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rotate }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.15, ease: 'easeOut' }}
                    className="absolute h-3 w-3 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleOpen}
            aria-label={
              opened
                ? 'Gulir ke isi scrapbook'
                : 'Buka amplop ucapan ulang tahun, wisuda S.Kep., dan anniversary untuk Rima'
            }
            className="group relative flex w-[min(90vw,390px)] flex-col items-center focus-visible:outline-gold-light"
          >
            {/* Floating "click me!" prompt before opening */}
            {!opened && (
              <motion.span
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-3 font-hand text-2xl sm:text-3xl text-gold-light"
              >
                click me!
              </motion.span>
            )}

            {/* Envelope Body */}
            <div className="relative h-[230px] sm:h-[260px] w-full [perspective:1000px]">
              {/* Back Pocket */}
              <div className="absolute inset-0 rounded-2xl border-2 border-paper-border bg-paper-aged shadow-paper" />

              {/* Rising Celebration Card */}
              <motion.div
                initial={false}
                animate={
                  opened
                    ? { y: -74, scale: 1.02, opacity: 1 }
                    : { y: 8, scale: 0.96, opacity: 0.92 }
                }
                transition={{ type: 'spring', stiffness: 180, damping: 20, delay: opened ? 0.18 : 0 }}
                className="paper-grain absolute inset-x-3 top-3 z-10 rounded-xl border border-gold/50 px-4 py-5 text-center text-ink shadow-polaroid"
              >
                <p className="font-hand text-lg text-crimson leading-none">
                  06 Januari / Usia ke-22
                </p>
                <p className="mt-1.5 font-serif text-lg sm:text-xl font-bold leading-snug text-ink">
                  Happy 22nd Birthday, Happy Graduation S.Kep., &amp; Happy Anniversary, Rima!
                </p>
                <p className="mt-2 text-xs text-ink-muted">
                  Untuk {CELEBRATION_META.currentTitle} (Calon {CELEBRATION_META.futureTitle})
                </p>
              </motion.div>

              {/* Top Flap (Opens in 3D) */}
              <motion.div
                initial={false}
                animate={{ rotateX: opened ? 175 : 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center' }}
                className={`absolute inset-x-0 top-0 h-[132px] sm:h-[146px] ${
                  opened ? 'z-0' : 'z-30'
                }`}
              >
                <svg viewBox="0 0 390 146" className="h-full w-full drop-shadow-sm" aria-hidden="true">
                  <path
                    d="M6 2 H384 L195 140 Z"
                    fill="#FAF6F0"
                    stroke="#DFD2C0"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M18 8 H372 L195 130 Z"
                    fill="none"
                    stroke="#D4A351"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                </svg>
              </motion.div>

              {/* Front Envelope Pocket */}
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl">
                <svg viewBox="0 0 390 260" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 0 L195 138 L0 260 Z" fill="#F6EFE5" stroke="#DFD2C0" strokeWidth="1.5" />
                  <path d="M390 0 L195 138 L390 260 Z" fill="#F3EADF" stroke="#DFD2C0" strokeWidth="1.5" />
                  <path d="M0 260 L195 122 L390 260 Z" fill="#FAF6F0" stroke="#DFD2C0" strokeWidth="2" />
                </svg>
              </div>

              {/* Wax Seal Heart */}
              <motion.div
                initial={false}
                animate={
                  opened
                    ? { scale: 0, opacity: 0 }
                    : { scale: [1, 1.06, 1], opacity: 1 }
                }
                transition={
                  opened
                    ? { duration: 0.25 }
                    : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                }
                className="pointer-events-none absolute left-1/2 top-[116px] sm:top-[128px] z-40 -translate-x-1/2 -translate-y-1/2"
              >
                <WaxSealHeart className="h-16 w-16 drop-shadow-md" />
              </motion.div>
            </div>
          </button>

          {/* Compact mobile flanking art underneath so iPhone stays balanced */}
          <div className="mt-5 flex items-center justify-center gap-8 md:hidden">
            <VintageCameraArt className="h-16 w-20 -rotate-6 opacity-95" />
            <RoseBouquetArt className="h-20 w-16 rotate-6 opacity-95" />
          </div>
        </div>

        {/* Right: Rose Bouquet */}
        <motion.div
          initial={{ opacity: 0, x: 24, rotate: 10 }}
          animate={{ opacity: 1, x: 0, rotate: 8 }}
          transition={{ duration: 0.7 }}
          className="hidden md:block -ml-5 z-10 select-none"
        >
          <RoseBouquetArt className="w-32 h-40 drop-shadow-md" />
        </motion.div>
      </div>

      {/* Action Cue */}
      <div className="mt-8 text-center">
        {opened ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onScrollToScrapbook}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-gold-light/60 bg-crimson-deep px-6 py-3 text-sm font-semibold text-paper shadow-paper transition-opacity active:opacity-85"
          >
            <span>Buka Lembaran Scrapbook</span>
            <ChevronDown className="h-4 w-4 text-gold-light" aria-hidden="true" />
          </motion.button>
        ) : (
          <p className="max-w-xs text-xs sm:text-sm text-paper/85">
            Ketuk segel hati di amplop untuk membuka ucapan sekaligus memutar playlist kamu.
          </p>
        )}
      </div>
    </section>
  );
}
