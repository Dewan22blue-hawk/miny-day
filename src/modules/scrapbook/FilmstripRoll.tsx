import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { MEMORIES } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import {
  BirthdayBuntingArt,
  FloralBouquetCorner,
  RibbonBowArt,
  StarSticker,
} from './ScrapbookArt';
import { HandDrawnTitleAccent } from './CelebrationEffects';

interface FilmstripRollProps {
  onOpenPhoto: (memoryId: string) => void;
  onOpenRecap?: () => void;
}

const FRAME_STEP_PX = 256;

export function FilmstripRoll({ onOpenPhoto, onOpenRecap }: FilmstripRollProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const interactionPausedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);

  const [autoRunning, setAutoRunning] = useState(true);
  const [activeFrame, setActiveFrame] = useState(1);

  const frames = MEMORIES;
  // Duplicate frames once for seamless continuous auto-play carousel loop
  const trackFrames = useMemo(
    () => [
      ...frames.map((item, idx) => ({ item, idx, copy: 0 })),
      ...frames.map((item, idx) => ({ item, idx, copy: 1 })),
    ],
    [frames],
  );

  // Smooth continuous auto-play glide (rAF driven, pauses on hover/touch/reduced-motion)
  useEffect(() => {
    if (!autoRunning || prefersReducedMotion) return;
    const el = scrollerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!interactionPausedRef.current) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          const nextLeft = el.scrollLeft + 44 * dt;
          el.scrollLeft = nextLeft >= halfWidth ? nextLeft - halfWidth : nextLeft;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoRunning, prefersReducedMotion]);

  // Track live active frame index cleanly
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let raf = 0;

    const handleScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth <= 0) return;
        const normalized = ((el.scrollLeft % halfWidth) + halfWidth) % halfWidth;
        const idx = Math.floor((normalized / halfWidth) * frames.length) % frames.length;
        setActiveFrame(idx + 1);
      });
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [frames.length]);

  const pauseTemporarily = (ms = 2400) => {
    interactionPausedRef.current = true;
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      interactionPausedRef.current = false;
    }, ms);
  };

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const scrollByAmount = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    pauseTemporarily(2600);
    const halfWidth = el.scrollWidth / 2;
    if (delta < 0 && el.scrollLeft + delta < 0 && halfWidth > 0) {
      el.scrollLeft += halfWidth;
    }
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section
      id="scrapbook-filmstrip"
      aria-label="Roll film 35mm kenangan Denny dan Rima"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto mb-5 flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <p className="font-hand text-2xl text-gold-light">Candid Roll / 35mm Carousel</p>
            <span className="rounded-full border border-gold-light/40 bg-crimson-deep/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-gold-light tabular-nums">
              FRAME {String(activeFrame).padStart(2, '0')} / {String(frames.length).padStart(2, '0')}
            </span>
          </div>
          <h2 className="font-serif text-[clamp(1.6rem,4vw,2.35rem)] font-bold text-paper">
            Potongan Kecil Hari-Hari Kita
          </h2>
          <HandDrawnTitleAccent color="#E8C574" className="mt-1 w-40 h-2.5" />
        </div>

        {/* Accessible Carousel Controls + Recap Story Trigger */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenRecap && (
            <button
              type="button"
              onClick={onOpenRecap}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-gold-light px-4 py-2 text-xs font-bold text-ink shadow-sm active:opacity-85"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Recap Album Terbaik</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setAutoRunning((v) => !v)}
            aria-pressed={autoRunning}
            aria-label={autoRunning ? 'Jeda auto-play carousel filmstrip' : 'Putar auto-play carousel filmstrip'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
              autoRunning
                ? 'border-gold-light/60 bg-crimson-deep text-gold-light'
                : 'border-paper/30 bg-black/25 text-paper'
            }`}
          >
            {autoRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoRunning ? 'Auto-Jalan' : 'Dijeda'}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollByAmount(-FRAME_STEP_PX)}
            aria-label="Geser filmstrip ke kiri"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/30 bg-crimson-deep text-paper hover:bg-crimson-deep/80"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(FRAME_STEP_PX)}
            aria-label="Geser filmstrip ke kanan"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/30 bg-crimson-deep text-paper hover:bg-crimson-deep/80"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Black Cinema 35mm Filmstrip Container with Celebration Bouquet & Bunting Frame */}
      <div
        onMouseEnter={() => {
          interactionPausedRef.current = true;
        }}
        onMouseLeave={() => {
          interactionPausedRef.current = false;
        }}
        onTouchStart={() => {
          interactionPausedRef.current = true;
        }}
        onTouchEnd={() => pauseTemporarily(2000)}
        className="relative border-y-2 border-gold/45 bg-[#161314] py-4 shadow-2xl"
      >
        {/* Festive Bunting & Floral Bouquet Corner Accents */}
        <div className="pointer-events-none absolute -top-5 inset-x-0 z-20 mx-auto hidden max-w-4xl opacity-85 md:block">
          <BirthdayBuntingArt className="h-8 w-full" />
        </div>
        <FloralBouquetCorner className="pointer-events-none absolute -top-6 left-2 z-20 h-16 w-16 sticker-diecut sm:left-5" />
        <RibbonBowArt className="pointer-events-none absolute -top-6 right-16 z-20 h-12 w-16 rotate-6 sticker-diecut" />
        <StarSticker className="pointer-events-none absolute -top-4 right-5 z-20 h-8 w-8 rotate-12 sticker-diecut" />
        <FloralBouquetCorner
          flipX
          flipY
          className="pointer-events-none absolute -bottom-6 right-2 z-20 h-16 w-16 sticker-diecut sm:right-5"
        />

        {/* Edge Cinema Vignette */}
        <div aria-hidden="true" className="film-vignette pointer-events-none absolute inset-0 z-10" />

        {/* Unified Scrolling 35mm Track (Sprocket Holes Move Together with Frames!) */}
        <div
          ref={scrollerRef}
          className="no-scrollbar flex overflow-x-auto px-4 sm:px-8"
        >
          <div className="flex w-max gap-4">
            {trackFrames.map(({ item, idx, copy }) => (
              <div key={`${copy}-${item.id}`} className="flex w-[224px] sm:w-[252px] shrink-0 flex-col">
                {/* Top Synchronized Sprocket Holes */}
                <div aria-hidden="true" className="mb-2.5 flex justify-between px-2 opacity-85">
                  {Array.from({ length: 6 }).map((_, s) => (
                    <span key={s} className="h-3 w-5 rounded-[3px] bg-crimson/85" />
                  ))}
                </div>

                {/* Clickable 35mm Photo Frame */}
                <button
                  type="button"
                  onClick={() => {
                    playSfx('shutter');
                    onOpenPhoto(item.id);
                  }}
                  aria-label={`Buka frame ${idx + 1}: ${item.title}`}
                  className="group relative w-full overflow-hidden rounded-lg border-2 border-[#342D2F] bg-[#221D1F] p-2 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold/60 active:scale-[0.98]"
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-gold-light/90">
                    <span>{String(idx + 1).padStart(2, '0')}A</span>
                    <span>DENARA 400</span>
                  </div>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded bg-paper-aged">
                    <MemoryImage
                      item={item}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 truncate font-hand text-lg text-paper">{item.title}</p>
                </button>

                {/* Bottom Synchronized Sprocket Holes */}
                <div aria-hidden="true" className="mt-2.5 flex justify-between px-2 opacity-85">
                  {Array.from({ length: 6 }).map((_, s) => (
                    <span key={s} className="h-3 w-5 rounded-[3px] bg-crimson/85" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
