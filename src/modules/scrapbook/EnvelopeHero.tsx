import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownToLine, ArrowUpFromLine, ChevronDown, Mail, PartyPopper } from 'lucide-react';
import { CELEBRATION_META } from '../../data/memories';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import {
  BirthdayBuntingArt,
  FloralBouquetCorner,
  LaurelWreathCorner,
  RoseBouquetArt,
  VintageCameraArt,
  WaxSealHeart,
} from './ScrapbookArt';
import { CelebrationBurst, HandDrawnTitleAccent } from './CelebrationEffects';
import { EDITORIAL_EASE, PAPER_SPRING } from './scrapbookMotion';

interface EnvelopeHeroProps {
  opened: boolean;
  onOpen: () => void;
  onReset?: () => void;
  onScrollToScrapbook: () => void;
}

export function EnvelopeHero({
  opened,
  onOpen,
  onReset,
  onScrollToScrapbook,
}: EnvelopeHeroProps) {
  const { startPlayback, playSfx } = useAudioPlayer();
  const { isMobile, prefersReducedMotion } = useDeviceProfile();
  const [burstKey, setBurstKey] = useState(0);
  const [cameraFlash, setCameraFlash] = useState(false);
  // Two-stage tactile extraction: 'inside' -> 'rising' (sliding clear of pocket) -> 'extracted' (lifted fully in front)
  const [letterStage, setLetterStage] = useState<'inside' | 'rising' | 'extracted'>(
    opened ? 'extracted' : 'inside',
  );
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!opened) {
      setLetterStage('inside');
      return;
    }
    if (prefersReducedMotion) {
      setLetterStage('extracted');
      return;
    }
    setLetterStage('rising');
    const t = window.setTimeout(() => setLetterStage('extracted'), 440);
    return () => window.clearTimeout(t);
  }, [opened, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Subtle pointer tilt on desktop only (disabled on mobile & reduced motion)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 24 });
  const tiltRotateY = useTransform(smoothX, [-1, 1], [-4, 4]);
  const tiltRotateX = useTransform(smoothY, [-1, 1], [4, -4]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const triggerBurst = () => {
    setBurstKey((k) => k + 1);
  };

  const handleOpen = () => {
    if (!opened) {
      playSfx('envelope');
      startPlayback();
      triggerBurst();
      onOpen();
      return;
    }
    if (letterStage !== 'extracted') {
      playSfx('pageflip');
      setLetterStage('extracted');
    } else {
      onScrollToScrapbook();
    }
  };

  const toggleExtractLetter = () => {
    if (!opened) return;
    playSfx('pageflip');
    setLetterStage((prev) => (prev === 'extracted' ? 'rising' : 'extracted'));
  };

  const handleCloseEnvelope = () => {
    if (!opened || !onReset) return;
    playSfx('pageflip');
    if (prefersReducedMotion) {
      setLetterStage('inside');
      onReset();
      return;
    }
    setLetterStage('inside');
    closeTimerRef.current = window.setTimeout(() => {
      onReset();
    }, 320);
  };

  const handleCameraClick = () => {
    playSfx('shutter');
    setCameraFlash(true);
    window.setTimeout(() => setCameraFlash(false), 260);
  };

  return (
    <section
      aria-label="Amplop pembuka perayaan Denny dan Rima"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 sm:py-20"
    >
      {/* Top Celebration Bunting Garland */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-4xl px-4 opacity-85">
        <BirthdayBuntingArt className="h-9 sm:h-11 w-full" />
      </div>

      {/* Subtle Corner Botanical & Graduation Framing */}
      <FloralBouquetCorner className="pointer-events-none absolute left-2 top-10 z-10 hidden h-20 w-20 opacity-85 sm:block lg:left-6 lg:h-24 lg:w-24 sticker-diecut" />
      <LaurelWreathCorner
        flipX
        className="pointer-events-none absolute right-2 top-10 z-10 hidden h-20 w-20 opacity-85 sm:block lg:right-6 lg:h-24 lg:w-24 sticker-diecut"
      />

      {/* Camera Shutter Flash Easter Egg */}
      {cameraFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-paper/45 transition-opacity"
        />
      )}

      {/* Top Dedication Header */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
        className="relative z-20 mb-6 flex flex-col items-center text-center sm:mb-8"
      >
        <p className="font-hand text-2xl sm:text-3xl text-gold-light">
          {CELEBRATION_META.celebrationDate} / Untuk {CELEBRATION_META.currentTitle}
        </p>
        <h1 className="mt-1 font-serif text-[clamp(2.1rem,6vw,3.9rem)] font-bold leading-tight text-paper">
          Denny &amp; Rima
        </h1>
        <HandDrawnTitleAccent color="#E8C574" className="mt-1 w-40 sm:w-52 h-3" />
      </motion.div>

      {/* Main Envelope Stage flanked by Camera & Rose Bouquet */}
      <div className="relative flex w-full max-w-3xl items-center justify-center">
        {/* Left: Interactive Vintage Camera (Shutter Easter Egg) */}
        <motion.button
          type="button"
          onClick={handleCameraClick}
          aria-label="Klik kamera vintage untuk efek shutter"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -24, rotate: -10 }}
          animate={{ opacity: 1, x: 0, rotate: -8 }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.06, rotate: -4 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="hidden md:block -mr-6 z-10 select-none cursor-pointer"
        >
          <VintageCameraArt className="w-36 h-28 sticker-diecut" />
        </motion.button>

        {/* Center: Interactive Envelope */}
        <motion.div
          style={
            !isMobile && !prefersReducedMotion
              ? { rotateX: tiltRotateX, rotateY: tiltRotateY, transformPerspective: 1000 }
              : undefined
          }
          className="relative z-20 flex flex-col items-center"
        >
          {/* Organic Rose Petal, Confetti & Star Burst on Open */}
          <CelebrationBurst burstKey={burstKey} theme="all" />

          <div
            className={`group relative flex w-[min(92vw,400px)] flex-col items-center transition-all duration-500 ${
              letterStage === 'extracted' ? 'mt-16 sm:mt-20' : 'mt-0'
            }`}
          >
            {/* Settled prompt before opening (zero infinite bounce) */}
            {!opened && (
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="mb-3 font-hand text-2xl sm:text-3xl text-gold-light transition-transform duration-200 group-hover:-translate-y-1"
              >
                click me!
              </motion.span>
            )}

            {/* Envelope Body */}
            <div className="relative h-[230px] sm:h-[260px] w-full [perspective:1100px]">
              {/* Back Pocket with Crimson-Gold Inner Foil Liner */}
              <button
                type="button"
                onClick={handleOpen}
                aria-label={
                  opened
                    ? 'Ketuk amplop untuk mengeluarkan surat atau lanjut ke scrapbook'
                    : 'Buka amplop ucapan ulang tahun, wisuda S.Kep., dan anniversary untuk Rima'
                }
                className="absolute inset-0 overflow-hidden rounded-2xl border-2 border-paper-border bg-paper-aged shadow-paper focus-visible:outline-gold-light"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-2 top-2 h-28 rounded-t-xl bg-gradient-to-b from-[#7E121B] via-[#9E1B24] to-[#B8232E] opacity-90"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(232,197,116,0.16) 0px, rgba(232,197,116,0.16) 1px, transparent 1px, transparent 12px)',
                  }}
                />
              </button>

              {/* Full Extractable Celebration Letter Card */}
              <motion.div
                initial={false}
                drag={opened && !prefersReducedMotion ? 'y' : false}
                dragConstraints={{ top: -180, bottom: 20 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (!opened) return;
                  if (info.offset.y < -35) {
                    playSfx('pageflip');
                    setLetterStage('extracted');
                  } else if (info.offset.y > 45) {
                    playSfx('pageflip');
                    setLetterStage('rising');
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!opened) {
                    handleOpen();
                  } else {
                    toggleExtractLetter();
                  }
                }}
                animate={
                  letterStage === 'extracted'
                    ? { y: -112, scale: 1.04, rotate: -1, opacity: 1 }
                    : letterStage === 'rising'
                      ? { y: -176, scale: 1.0, rotate: 0, opacity: 1 }
                      : { y: 10, scale: 0.95, rotate: 0, opacity: 0.94 }
                }
                transition={{ ...PAPER_SPRING, delay: letterStage === 'rising' ? 0.14 : 0 }}
                className={`paper-grain absolute inset-x-2.5 top-3 rounded-2xl border-2 border-gold/65 px-5 py-5 text-center text-ink shadow-2xl ${
                  letterStage === 'extracted'
                    ? 'z-40 cursor-grab active:cursor-grabbing'
                    : 'z-10 cursor-pointer'
                }`}
              >
                <p className="font-hand text-lg sm:text-xl font-bold text-crimson leading-none">
                  06 Januari / Usia ke-22
                </p>
                <p className="mt-1.5 font-serif text-lg sm:text-[21px] font-bold leading-snug text-ink">
                  Happy 22nd Birthday, Happy Graduation S.Kep., &amp; Happy Anniversary, Rima!
                </p>
                <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-ink">
                  Selamat ulang tahun ke-22 dan selamat atas gelar{' '}
                  <span className="font-semibold text-crimson">{CELEBRATION_META.currentTitle}</span>.
                  Semangat terus berjuang di Profesi Ners menuju{' '}
                  <span className="font-semibold text-gold-deep">{CELEBRATION_META.futureTitle}</span>!
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-paper-border/80 pt-2.5 text-[11px]">
                  <span className="font-hand text-lg text-crimson">With love, Denny</span>
                  {opened && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-light/30 px-2.5 py-0.5 font-semibold text-gold-deep">
                      {letterStage === 'extracted' ? (
                        <>
                          <ArrowDownToLine className="h-3 w-3" aria-hidden="true" />
                          <span>Selipkan</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpFromLine className="h-3 w-3" aria-hidden="true" />
                          <span>Angkat Surat</span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </motion.div>

              {/* Top Flap (Opens in 3D with Gold Filigree) */}
              <motion.div
                initial={false}
                animate={{ rotateX: opened ? 175 : 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.65, ease: EDITORIAL_EASE }}
                style={{ transformOrigin: 'top center' }}
                className={`pointer-events-none absolute inset-x-0 top-0 h-[132px] sm:h-[146px] ${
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
                    d="M20 8 H370 L195 128 Z"
                    fill="none"
                    stroke="#D4A351"
                    strokeOpacity="0.55"
                    strokeWidth="1.3"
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

              {/* Wax Seal Heart (Tactile Stamp Physics, Zero Infinite Pulse) */}
              <motion.div
                initial={false}
                animate={opened ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                onClick={handleOpen}
                className={`absolute left-1/2 top-[116px] sm:top-[128px] z-40 -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
                  opened ? 'pointer-events-none' : 'cursor-pointer'
                }`}
              >
                <WaxSealHeart className="h-16 w-16 drop-shadow-md" />
              </motion.div>
            </div>
          </div>

          {/* Compact mobile flanking art underneath so iPhone stays balanced */}
          <div className="mt-5 flex items-center justify-center gap-8 md:hidden">
            <button
              type="button"
              onClick={handleCameraClick}
              aria-label="Klik kamera vintage"
              className="active:scale-95 transition-transform"
            >
              <VintageCameraArt className="h-16 w-20 -rotate-6 opacity-95 sticker-diecut" />
            </button>
            <RoseBouquetArt className="h-20 w-16 rotate-6 opacity-95 sticker-diecut" />
          </div>
        </motion.div>

        {/* Right: Rose Bouquet */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24, rotate: 10 }}
          animate={{ opacity: 1, x: 0, rotate: 8 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="hidden md:block -ml-5 z-10 select-none"
        >
          <RoseBouquetArt className="w-32 h-40 sticker-diecut" />
        </motion.div>
      </div>

      {/* Action Cue + Celebration Controls */}
      <div className="relative z-20 mt-8 flex flex-col items-center gap-3 text-center">
        {opened ? (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <motion.button
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onScrollToScrapbook}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-gold-light/60 bg-crimson-deep px-6 py-3 text-sm font-semibold text-paper shadow-paper transition-opacity active:opacity-85"
            >
              <span>Buka Lembaran Scrapbook</span>
              <ChevronDown className="h-4 w-4 text-gold-light" aria-hidden="true" />
            </motion.button>

            <button
              type="button"
              onClick={() => {
                playSfx('chime');
                triggerBurst();
              }}
              aria-label="Taburkan kelopak mawar dan konfeti perayaan"
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full bg-gold-light px-4 py-3 text-xs font-bold text-ink shadow-paper transition-transform active:scale-95"
            >
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              <span>Rayakan!</span>
            </button>

            {onReset && (
              <button
                type="button"
                onClick={handleCloseEnvelope}
                aria-label="Tutup kembali amplop pembuka"
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-paper/35 bg-black/25 px-4 py-3 text-xs font-semibold text-paper hover:bg-black/40 active:scale-95 transition-transform"
              >
                <Mail className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>Tutup Amplop</span>
              </button>
            )}
          </div>
        ) : (
          <p className="max-w-xs text-xs sm:text-sm text-paper/85">
            Ketuk segel hati di amplop untuk membuka ucapan sekaligus memutar playlist kamu.
          </p>
        )}
      </div>
    </section>
  );
}
