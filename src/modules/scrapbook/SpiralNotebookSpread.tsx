import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, Hand, Pause, Play } from 'lucide-react';
import { CELEBRATION_META, FLIPBOOK_SPREADS, MEMORIES } from '../../data/memories';
import type { FlipbookSpread, MemoryItem } from '../../types/celebration';
import { MemoryImage } from '../../components/common/MemoryImage';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import {
  BirthdayBuntingArt,
  Cupcake22Art,
  FloralBouquetCorner,
  LaurelWreathCorner,
  NursingGradBadgeArt,
  PostmarkStamp,
  StarSticker,
  WashiTapeStrip,
} from './ScrapbookArt';
import { CelebrationBurst, HandDrawnTitleAccent } from './CelebrationEffects';

interface SpiralNotebookSpreadProps {
  onOpenPhoto: (memoryId: string) => void;
}

const RINGS_DESKTOP = Array.from({ length: 11 }, (_, i) => i);
const RINGS_MOBILE = Array.from({ length: 8 }, (_, i) => i);

const QUICK_CHAPTERS = [
  { label: '22nd Birthday', pageIndex: 0 },
  { label: 'Wisuda S.Kep.', pageIndex: 2 },
  { label: 'Profesi Ners', pageIndex: 3 },
  { label: 'Anniversary 06 Jan', pageIndex: 4 },
];

interface ActiveFlip {
  from: number;
  to: number;
  direction: 'next' | 'prev';
}

function LeftPageContent({ spread }: { spread: FlipbookSpread }) {
  return (
    <div className="paper-grain notebook-lines relative flex h-full flex-col justify-between p-6 sm:p-8 md:p-10 md:pr-12 text-ink select-none">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-hand text-xl text-crimson font-bold">{spread.chapterTag}</span>
          <span className="rounded-full bg-gold-deep/10 px-3 py-1 text-xs font-semibold text-gold-deep">
            {spread.dateBadge}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          {spread.motif === 'cupcake' ? (
            <Cupcake22Art className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />
          ) : spread.motif === 'grad' ? (
            <NursingGradBadgeArt className="h-14 w-16 shrink-0" />
          ) : (
            <StarSticker className="h-12 w-12 shrink-0 -rotate-6" fill="#C94452" />
          )}
          <div>
            <p className="font-hand text-2xl text-gold-deep leading-none">{spread.subtitle}</p>
            <h2 className="mt-1 font-serif text-[clamp(1.5rem,3.6vw,2.2rem)] font-bold leading-tight text-ink">
              {spread.heading}
            </h2>
            <HandDrawnTitleAccent color="#D4A351" className="mt-1 w-32 h-2" />
          </div>
        </div>

        <div className="mt-4 space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-ink">
          {spread.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
      </div>

      <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-paper-border pt-3.5">
        <PostmarkStamp
          topText={spread.chapter === 'graduation' ? 'S.KEP -> NS.' : '06 JAN · 22ND'}
          bottomText="DENARA POST"
          tone={spread.chapter === 'graduation' ? 'gold' : 'crimson'}
          className="pointer-events-none absolute -top-11 right-2 hidden h-12 w-24 opacity-55 sm:block"
        />
        <div>
          <p className="font-hand text-2xl text-crimson">{spread.signature}</p>
          <p className="text-xs text-ink-muted">
            {CELEBRATION_META.currentTitle} / Calon {CELEBRATION_META.futureTitle}
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-ink-muted">
          Hal. {String(spread.pageNumber * 2 - 1).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

function RightPageContent({
  spread,
  primaryPhoto,
  secondaryPhoto,
  onOpenPhoto,
  canFlipNext,
  onFlipNext,
}: {
  spread: FlipbookSpread;
  primaryPhoto: MemoryItem;
  secondaryPhoto?: MemoryItem;
  onOpenPhoto: (memoryId: string) => void;
  canFlipNext: boolean;
  onFlipNext: () => void;
}) {
  return (
    <div className="paper-grain relative flex h-full flex-col items-center justify-between p-6 sm:p-8 md:p-10 md:pl-12 text-ink select-none">
      <div className="relative my-auto flex w-full max-w-[310px] flex-col items-center">
        {/* Torn-edge Archival Washi Tape */}
        <WashiTapeStrip
          variant={spread.chapter === 'anniversary' ? 'crimson' : 'gold'}
          className="pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-28 -translate-x-1/2 -rotate-2 drop-shadow-sm"
        />

        {/* Star Stickers */}
        <StarSticker className="absolute -left-3 top-10 z-20 h-7 w-7 -rotate-12" />
        <StarSticker className="absolute -right-2 bottom-14 z-20 h-6 w-6 rotate-12" fill="#C94452" />

        {/* Secondary Mini Polaroid peeking behind when available */}
        {secondaryPhoto && (
          <button
            type="button"
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPhoto(secondaryPhoto.id);
            }}
            aria-label={`Perbesar foto ${secondaryPhoto.title}`}
            className="absolute -right-4 -top-4 z-10 hidden sm:block w-28 rotate-12 rounded bg-white p-1.5 pb-4 shadow-polaroid transition-transform hover:scale-105 hover:z-30"
          >
            <div className="aspect-square overflow-hidden bg-paper-aged">
              <MemoryImage
                key={secondaryPhoto.id}
                item={secondaryPhoto}
                className="h-full w-full object-cover pointer-events-none"
              />
            </div>
            <p className="mt-1 truncate font-hand text-xs text-ink text-center">
              {secondaryPhoto.title}
            </p>
          </button>
        )}

        {/* Primary Polaroid */}
        <motion.button
          type="button"
          data-no-flip="true"
          whileHover={{ y: -4, rotate: 0 }}
          whileTap={{ scale: 0.98 }}
          onClick={(e) => {
            e.stopPropagation();
            onOpenPhoto(primaryPhoto.id);
          }}
          aria-label={`Perbesar foto ${primaryPhoto.title}`}
          className="relative z-10 w-full rotate-1 rounded-md border border-paper-border bg-white p-3 pb-6 text-left shadow-polaroid transition-shadow hover:shadow-polaroid-lift"
        >
          <div className="aspect-[4/5] max-h-[300px] w-full overflow-hidden rounded-sm bg-paper-aged">
            <MemoryImage
              key={primaryPhoto.id}
              item={primaryPhoto}
              loading="eager"
              className="h-full w-full object-cover pointer-events-none"
            />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2 px-1">
            <p className="font-hand text-2xl sm:text-3xl font-bold text-crimson">
              {spread.polaroidCaption}
            </p>
            <span className="font-hand text-lg text-ink-muted">{spread.polaroidDate}</span>
          </div>
          <p className="px-1 text-xs text-ink-muted">Ketuk foto untuk baca ceritanya</p>
        </motion.button>

        {/* Secondary Photo Pill on small mobile screens */}
        {secondaryPhoto && (
          <button
            type="button"
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPhoto(secondaryPhoto.id);
            }}
            className="mt-3 sm:hidden min-h-[44px] w-full rounded-xl border border-paper-border bg-paper-aged px-3 py-2 text-xs font-semibold text-ink"
          >
            + Lihat foto kedua: {secondaryPhoto.title}
          </button>
        )}
      </div>

      {/* Bottom Right Page Number + Subtle Corner Flip Cue */}
      <div className="mt-4 flex w-full items-center justify-between border-t border-paper-border/70 pt-3">
        <span className="font-mono text-xs text-ink-muted">
          Hal. {String(spread.pageNumber * 2).padStart(2, '0')}
        </span>
        {canFlipNext ? (
          <button
            type="button"
            data-no-flip="true"
            onClick={(e) => {
              e.stopPropagation();
              onFlipNext();
            }}
            className="font-hand text-lg font-bold text-crimson hover:underline"
          >
            Geser atau ketuk untuk balik halaman
          </button>
        ) : (
          <span className="font-hand text-lg text-gold-deep">Halaman terakhir</span>
        )}
      </div>
    </div>
  );
}

export function SpiralNotebookSpread({ onOpenPhoto }: SpiralNotebookSpreadProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();
  const [pageIndex, setPageIndex] = useState(0);
  const [activeFlip, setActiveFlip] = useState<ActiveFlip | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [milestoneBurstKey, setMilestoneBurstKey] = useState(0);

  const bookRef = useRef<HTMLDivElement | null>(null);
  const mobileBookRef = useRef<HTMLDivElement | null>(null);
  const isAnimatingRef = useRef(false);

  // Real-time 3D angle for Desktop turning leaf (0deg = flat right, -180deg = flat left)
  const leafAngle = useMotionValue(0);
  const frontShadowOpacity = useTransform(leafAngle, [0, -90, -180], [0, 0.36, 0.42]);
  const backShadowOpacity = useTransform(leafAngle, [0, -90, -180], [0.42, 0.36, 0]);
  const castShadowOpacity = useTransform(leafAngle, [0, -90, -180], [0, 0.24, 0]);
  const creaseGlareOpacity = useTransform(leafAngle, [0, -60, -90, -120, -180], [0, 0.22, 0.32, 0.22, 0]);

  // Real-time 3D angle for Mobile single-page swipe flip
  const mobileAngle = useMotionValue(0);
  const mobileX = useTransform(mobileAngle, [-90, 0, 90], [-42, 0, 42]);

  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    lockedAxis: 'none' | 'x' | 'y';
    direction: 'next' | 'prev' | null;
    bookWidth: number;
    isMobileMode: boolean;
  } | null>(null);

  const totalPages = FLIPBOOK_SPREADS.length;

  const memoryMap = useMemo(() => {
    const map = new Map<string, MemoryItem>();
    MEMORIES.forEach((m) => map.set(m.id, m));
    return map;
  }, []);

  const getMemory = useCallback(
    (id?: string): MemoryItem => {
      return (id ? memoryMap.get(id) : undefined) ?? MEMORIES[0];
    },
    [memoryMap],
  );

  // Programmatic animated flip (buttons, chapter pills, corner click, auto-play)
  const flipTo = useCallback(
    (targetIdx: number) => {
      if (isAnimatingRef.current) return;
      const clamped = Math.max(0, Math.min(totalPages - 1, targetIdx));
      if (clamped === pageIndex) return;

      isAnimatingRef.current = true;
      const direction: 'next' | 'prev' = clamped > pageIndex ? 'next' : 'prev';
      playSfx('pageflip');
      setActiveFlip({ from: pageIndex, to: clamped, direction });

      const startDeg = direction === 'next' ? 0 : -180;
      const endDeg = direction === 'next' ? -180 : 0;
      leafAngle.set(startDeg);

      animate(leafAngle, endDeg, {
        duration: 0.6,
        ease: [0.32, 0.0, 0.18, 1],
        onComplete: () => {
          setPageIndex(clamped);
          setActiveFlip(null);
          leafAngle.set(0);
          isAnimatingRef.current = false;
        },
      });
    },
    [leafAngle, pageIndex, playSfx, totalPages],
  );

  const handleNext = useCallback(() => {
    if (pageIndex < totalPages - 1) flipTo(pageIndex + 1);
  }, [flipTo, pageIndex, totalPages]);

  const handlePrev = useCallback(() => {
    if (pageIndex > 0) flipTo(pageIndex - 1);
  }, [flipTo, pageIndex]);

  // =========================================================================
  // REAL-TIME FLIPHTML5 DRAG HANDLERS (DESKTOP 2-PAGE + MOBILE 1-PAGE)
  // =========================================================================
  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>, isMobileMode: boolean) => {
    if (isAnimatingRef.current) return;
    // Allow clicking buttons/Polaroids inside the page without hijacking taps
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[data-no-flip="true"]')) return;

    const container = isMobileMode ? mobileBookRef.current : bookRef.current;
    const width = container?.getBoundingClientRect().width || 600;

    dragSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      lockedAxis: 'none',
      direction: null,
      bookWidth: width,
      isMobileMode,
    };
  };

  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;

    const dx = e.clientX - sess.startX;
    const dy = e.clientY - sess.startY;
    const now = performance.now();
    const dt = Math.max(1, now - sess.lastTime);
    sess.velocityX = (e.clientX - sess.lastX) / dt;
    sess.lastX = e.clientX;
    sess.lastTime = now;

    if (sess.lockedAxis === 'none') {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        // User is scrolling vertically; release immediately
        sess.lockedAxis = 'y';
        dragSessionRef.current = null;
        return;
      }
      if (Math.abs(dx) > 8) {
        const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';
        const targetIdx = dir === 'next' ? pageIndex + 1 : pageIndex - 1;
        if (targetIdx < 0 || targetIdx >= totalPages) {
          dragSessionRef.current = null;
          return;
        }
        sess.lockedAxis = 'x';
        sess.direction = dir;
        setAutoPlay(false);
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);

        if (!sess.isMobileMode) {
          setActiveFlip({ from: pageIndex, to: targetIdx, direction: dir });
          leafAngle.set(dir === 'next' ? 0 : -180);
        }
      } else {
        return;
      }
    }

    if (sess.lockedAxis !== 'x' || !sess.direction) return;

    // Map drag distance smoothly to 0..1 progress across the page
    const dragSpan = sess.isMobileMode ? sess.bookWidth * 0.72 : sess.bookWidth * 0.56;
    if (sess.direction === 'next') {
      const progress = Math.max(0, Math.min(1, -dx / dragSpan));
      if (sess.isMobileMode) {
        mobileAngle.set(-progress * 72);
      } else {
        leafAngle.set(-progress * 180);
      }
    } else {
      const progress = Math.max(0, Math.min(1, dx / dragSpan));
      if (sess.isMobileMode) {
        mobileAngle.set(progress * 72);
      } else {
        leafAngle.set(-180 + progress * 180);
      }
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;
    dragSessionRef.current = null;
    setIsDragging(false);

    if (sess.lockedAxis !== 'x' || !sess.direction) return;

    const dir = sess.direction;
    const targetIdx = dir === 'next' ? pageIndex + 1 : pageIndex - 1;

    if (sess.isMobileMode) {
      const currentDeg = mobileAngle.get();
      const progress = Math.abs(currentDeg) / 72;
      const fastFlick = dir === 'next' ? sess.velocityX < -0.35 : sess.velocityX > 0.35;
      const shouldCommit = progress > 0.25 || fastFlick;

      isAnimatingRef.current = true;
      if (shouldCommit && targetIdx >= 0 && targetIdx < totalPages) {
        playSfx('pageflip');
        animate(mobileAngle, dir === 'next' ? -88 : 88, {
          duration: 0.22,
          ease: 'easeIn',
          onComplete: () => {
            setPageIndex(targetIdx);
            mobileAngle.set(dir === 'next' ? 35 : -35);
            animate(mobileAngle, 0, {
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
              onComplete: () => {
                isAnimatingRef.current = false;
              },
            });
          },
        });
      } else {
        animate(mobileAngle, 0, {
          type: 'spring',
          stiffness: 360,
          damping: 30,
          onComplete: () => {
            isAnimatingRef.current = false;
          },
        });
      }
      return;
    }

    // Desktop 2-page 3D leaf release: commit if > 26% turned OR fast flick, else spring back!
    const currentDeg = leafAngle.get();
    const progress = dir === 'next' ? -currentDeg / 180 : (currentDeg + 180) / 180;
    const fastFlick = dir === 'next' ? sess.velocityX < -0.32 : sess.velocityX > 0.32;
    const shouldCommit = progress > 0.26 || fastFlick;

    isAnimatingRef.current = true;
    if (shouldCommit) {
      playSfx('pageflip');
      const endDeg = dir === 'next' ? -180 : 0;
      animate(leafAngle, endDeg, {
        duration: Math.max(0.22, (1 - progress) * 0.48),
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          setPageIndex(targetIdx);
          setActiveFlip(null);
          leafAngle.set(0);
          isAnimatingRef.current = false;
        },
      });
    } else {
      const revertDeg = dir === 'next' ? 0 : -180;
      animate(leafAngle, revertDeg, {
        type: 'spring',
        stiffness: 320,
        damping: 28,
        onComplete: () => {
          setActiveFlip(null);
          leafAngle.set(0);
          isAnimatingRef.current = false;
        },
      });
    }
  };

  // Optional gentle Auto-Baca mode
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      if (isAnimatingRef.current) return;
      const next = (pageIndex + 1) % totalPages;
      flipTo(next);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPlay, flipTo, pageIndex, totalPages]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') {
        setAutoPlay(false);
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        setAutoPlay(false);
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Subtle celebration burst when landing on milestone spreads (Wisuda / Anniversary)
  useEffect(() => {
    if (pageIndex === 2 || pageIndex === 4) {
      setMilestoneBurstKey((k) => k + 1);
    }
  }, [pageIndex]);

  const currentSpread = FLIPBOOK_SPREADS[pageIndex];
  const leftBaseSpread =
    activeFlip && activeFlip.direction === 'prev'
      ? FLIPBOOK_SPREADS[activeFlip.to]
      : FLIPBOOK_SPREADS[pageIndex];
  const rightBaseSpread =
    activeFlip && activeFlip.direction === 'next'
      ? FLIPBOOK_SPREADS[activeFlip.to]
      : FLIPBOOK_SPREADS[pageIndex];

  const frontLeafSpread = activeFlip
    ? FLIPBOOK_SPREADS[activeFlip.direction === 'next' ? activeFlip.from : activeFlip.to]
    : null;
  const backLeafSpread = activeFlip
    ? FLIPBOOK_SPREADS[activeFlip.direction === 'next' ? activeFlip.to : activeFlip.from]
    : null;

  return (
    <section
      id="scrapbook-notebook"
      aria-label="Buku Flipbook 3D memori dan ucapan untuk Rima Maharani"
      className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14"
    >
      {/* Flipbook Header & Quick Chapter Jump Pills */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-hand text-2xl text-gold-light">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span>3D Interactive Flipbook</span>
          </p>
          <h2 className="font-serif text-[clamp(1.65rem,4vw,2.4rem)] font-bold text-paper leading-tight">
            Buku Kenangan &amp; Ucapan buat Rima Maharani
          </h2>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm text-paper/80">
            <Hand className="h-3.5 w-3.5 text-gold-light shrink-0" aria-hidden="true" />
            <span>Tahan &amp; geser halaman ke kiri atau kanan seperti buku asli untuk membalik halaman.</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_CHAPTERS.map((ch) => {
            const active =
              (ch.pageIndex === 0 && pageIndex <= 1) ||
              (ch.pageIndex === 2 && pageIndex === 2) ||
              (ch.pageIndex === 3 && pageIndex === 3) ||
              (ch.pageIndex === 4 && pageIndex >= 4);
            return (
              <button
                key={ch.label}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  flipTo(ch.pageIndex);
                }}
                className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-paper text-ink shadow-sm'
                    : 'border border-paper/30 bg-crimson-deep/75 text-paper hover:bg-crimson-deep'
                }`}
              >
                {ch.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP / TABLET (md+): FLIPHTML5 REAL-TIME DRAG 3D TWO-PAGE BOOK     */}
      {/* ===================================================================== */}
      <div className="relative hidden md:block [perspective:2200px]">
        <CelebrationBurst burstKey={milestoneBurstKey} theme={currentSpread.chapter} />

        {/* Dynamic Celebration Frame Accents based on active chapter */}
        {currentSpread.chapter === 'birthday' && (
          <div className="pointer-events-none absolute -top-5 inset-x-8 z-30">
            <BirthdayBuntingArt className="h-8 w-full opacity-90" />
          </div>
        )}
        {currentSpread.chapter === 'graduation' ? (
          <>
            <LaurelWreathCorner className="pointer-events-none absolute -left-4 -top-4 z-30 h-16 w-16 sticker-diecut" />
            <LaurelWreathCorner flipX className="pointer-events-none absolute -right-4 -top-4 z-30 h-16 w-16 sticker-diecut" />
          </>
        ) : (
          <>
            <FloralBouquetCorner className="pointer-events-none absolute -left-4 -top-4 z-30 h-16 w-16 sticker-diecut" />
            <FloralBouquetCorner flipX flipY className="pointer-events-none absolute -bottom-4 -right-4 z-30 h-16 w-16 sticker-diecut" />
          </>
        )}

        {/* Stacked Page Edges for 3D Book Thickness */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 inset-x-3 h-4 rounded-b-3xl border border-paper-border bg-paper-aged shadow-md"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3.5 inset-x-6 h-3 rounded-b-3xl border border-paper-border/80 bg-[#E6D9C7]"
        />

        <div
          ref={bookRef}
          onPointerDown={(e) => handleBookPointerDown(e, false)}
          onPointerMove={handleBookPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`relative grid min-h-[550px] grid-cols-2 rounded-3xl border border-paper-border/90 bg-paper shadow-paper touch-pan-y [transform-style:preserve-3d] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Base Left Page */}
          <div className="relative overflow-hidden rounded-l-3xl border-r border-paper-border/70">
            <LeftPageContent spread={leftBaseSpread} />
            {/* Spine inner shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ink/12 to-transparent"
            />
            {/* Interactive Peeled Left Corner Hint when previous page exists */}
            {pageIndex > 0 && !activeFlip && (
              <button
                type="button"
                data-no-flip="true"
                onClick={() => {
                  setAutoPlay(false);
                  handlePrev();
                }}
                aria-label="Balik ke halaman sebelumnya"
                className="group absolute bottom-0 left-0 z-20 h-14 w-14 overflow-hidden"
              >
                <span className="absolute bottom-0 left-0 h-0 w-0 border-b-[34px] border-r-[34px] border-b-[#DFD2C0] border-r-transparent shadow-md transition-all duration-200 group-hover:border-b-[46px] group-hover:border-r-[46px]" />
              </button>
            )}
          </div>

          {/* Base Right Page */}
          <div className="relative overflow-hidden rounded-r-3xl">
            <RightPageContent
              spread={rightBaseSpread}
              primaryPhoto={getMemory(rightBaseSpread.primaryMemoryId)}
              secondaryPhoto={
                rightBaseSpread.secondaryMemoryId
                  ? getMemory(rightBaseSpread.secondaryMemoryId)
                  : undefined
              }
              onOpenPhoto={onOpenPhoto}
              canFlipNext={pageIndex < totalPages - 1}
              onFlipNext={() => {
                setAutoPlay(false);
                handleNext();
              }}
            />
            {/* Spine inner shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-ink/12 to-transparent"
            />
            {/* Interactive Peeled Right Corner Hint (FlipHTML5 signature cue!) */}
            {pageIndex < totalPages - 1 && !activeFlip && (
              <button
                type="button"
                data-no-flip="true"
                onClick={() => {
                  setAutoPlay(false);
                  handleNext();
                }}
                aria-label="Balik ke halaman berikutnya"
                className="group absolute bottom-0 right-0 z-20 h-14 w-14 overflow-hidden"
              >
                <span className="absolute bottom-0 right-0 h-0 w-0 border-b-[34px] border-l-[34px] border-b-[#DFD2C0] border-l-transparent shadow-md transition-all duration-200 group-hover:border-b-[46px] group-hover:border-l-[46px]" />
              </button>
            )}
          </div>

          {/* Dynamic Cast Shadow Under Turning Leaf */}
          {activeFlip && (
            <motion.div
              style={{ opacity: castShadowOpacity }}
              className="pointer-events-none absolute inset-0 z-20 rounded-3xl bg-gradient-to-r from-black/25 via-black/45 to-black/25"
            />
          )}

          {/* LIVE DRAGGABLE 3D TURNING LEAF (Follows pointer 0deg -> -180deg!) */}
          {activeFlip && frontLeafSpread && backLeafSpread && (
            <motion.div
              style={{
                rotateY: leafAngle,
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-1/2"
            >
              {/* Front Face (Right Page Side) */}
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 overflow-hidden rounded-r-3xl border-l border-paper-border bg-paper shadow-2xl"
              >
                <RightPageContent
                  spread={frontLeafSpread}
                  primaryPhoto={getMemory(frontLeafSpread.primaryMemoryId)}
                  secondaryPhoto={
                    frontLeafSpread.secondaryMemoryId
                      ? getMemory(frontLeafSpread.secondaryMemoryId)
                      : undefined
                  }
                  onOpenPhoto={onOpenPhoto}
                  canFlipNext={false}
                  onFlipNext={() => {}}
                />
                <motion.div
                  style={{ opacity: frontShadowOpacity }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/15"
                />
                {!prefersReducedMotion && (
                  <motion.div
                    style={{ opacity: creaseGlareOpacity }}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                )}
              </div>

              {/* Back Face (Left Page Side) */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 overflow-hidden rounded-l-3xl border-r border-paper-border bg-paper shadow-2xl"
              >
                <LeftPageContent spread={backLeafSpread} />
                <motion.div
                  style={{ opacity: backShadowOpacity }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/35 via-transparent to-black/15"
                />
              </div>
            </motion.div>
          )}

          {/* Center Metallic Spiral Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-5 left-1/2 z-40 flex -translate-x-1/2 flex-col justify-between"
          >
            {RINGS_DESKTOP.map((r) => (
              <div key={r} className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-crimson-deep/65" />
                <span className="h-2.5 w-8 rounded-full border border-ink/60 bg-gradient-to-r from-ink/40 via-paper to-ink/45 shadow-sm" />
                <span className="h-2.5 w-2.5 rounded-full bg-crimson-deep/65" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* iPHONE / MOBILE (< md): LIVE DRAGGABLE 3D TOP-SPIRAL FLIPBOOK         */}
      {/* ===================================================================== */}
      <div className="relative md:hidden [perspective:1400px]">
        <div
          aria-hidden="true"
          className="flex items-center justify-evenly px-6 -mb-2.5 relative z-30"
        >
          {RINGS_MOBILE.map((r) => (
            <div key={r} className="flex flex-col items-center">
              <div className="h-6 w-2.5 rounded-full border-2 border-ink/70 bg-gradient-to-b from-paper-aged to-ink/30 shadow-sm" />
              <div className="-mt-1 h-2.5 w-2.5 rounded-full bg-crimson-deep/75" />
            </div>
          ))}
        </div>

        <motion.div
          ref={mobileBookRef}
          onPointerDown={(e) => handleBookPointerDown(e, true)}
          onPointerMove={handleBookPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            rotateY: mobileAngle,
            x: mobileX,
            transformStyle: 'preserve-3d',
          }}
          className="overflow-hidden rounded-3xl border border-paper-border bg-paper shadow-paper touch-pan-y"
        >
          <LeftPageContent spread={currentSpread} />
          <div className="border-t border-paper-border">
            <RightPageContent
              spread={currentSpread}
              primaryPhoto={getMemory(currentSpread.primaryMemoryId)}
              secondaryPhoto={
                currentSpread.secondaryMemoryId
                  ? getMemory(currentSpread.secondaryMemoryId)
                  : undefined
              }
              onOpenPhoto={onOpenPhoto}
              canFlipNext={pageIndex < totalPages - 1}
              onFlipNext={() => {
                setAutoPlay(false);
                handleNext();
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Flipbook Navigation Controls Bar (Accessible on iPhone & Desktop) */}
      <div className="relative mt-7 overflow-hidden rounded-2xl border border-paper/25 bg-crimson-deep/85 text-paper shadow-paper">
        {autoPlay && !prefersReducedMotion && (
          <motion.div
            key={`autobaca-${pageIndex}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 6.5, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            className="h-1 w-full bg-gold-light"
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            setAutoPlay(false);
            handlePrev();
          }}
          disabled={pageIndex === 0 || Boolean(activeFlip)}
          aria-label="Halaman flipbook sebelumnya"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-paper/30 bg-crimson px-4 py-2 text-xs sm:text-sm font-semibold text-paper transition-opacity hover:bg-crimson-bright disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Page Dots */}
          <div className="hidden sm:flex items-center gap-1.5" role="tablist" aria-label="Pilih halaman flipbook">
            {FLIPBOOK_SPREADS.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                role="tab"
                aria-selected={idx === pageIndex}
                aria-label={`Buka halaman ${idx + 1}: ${sp.heading}`}
                onClick={() => {
                  setAutoPlay(false);
                  flipTo(idx);
                }}
                className={`h-2.5 rounded-full transition-all ${
                  idx === pageIndex ? 'w-7 bg-gold-light' : 'w-2.5 bg-paper/40 hover:bg-paper/70'
                }`}
              />
            ))}
          </div>

          <span className="font-mono text-xs sm:text-sm font-semibold text-gold-light">
            Halaman {pageIndex + 1} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-pressed={autoPlay}
            aria-label={autoPlay ? 'Hentikan mode auto baca' : 'Mulai mode auto baca'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              autoPlay
                ? 'border-gold-light bg-gold-light text-ink'
                : 'border-paper/30 bg-black/20 text-paper hover:bg-black/30'
            }`}
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{autoPlay ? 'Jeda' : 'Auto-Baca'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setAutoPlay(false);
            handleNext();
          }}
          disabled={pageIndex === totalPages - 1 || Boolean(activeFlip)}
          aria-label="Halaman flipbook berikutnya"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gold-light px-4 py-2 text-xs sm:text-sm font-bold text-ink shadow-sm transition-opacity hover:opacity-95 disabled:opacity-40"
        >
          <span>Berikutnya</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
        </div>
      </div>
    </section>
  );
}
