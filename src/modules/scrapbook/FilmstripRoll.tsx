import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { MEMORIES } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import { RibbonBowArt, StarSticker } from './ScrapbookArt';

interface FilmstripRollProps {
  onOpenPhoto: (memoryId: string) => void;
  onOpenRecap?: () => void;
}

export function FilmstripRoll({ onOpenPhoto, onOpenRecap }: FilmstripRollProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const frames = MEMORIES;

  const scrollByAmount = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Roll film 35mm kenangan Denny dan Rima"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto mb-5 flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
        <div>
          <p className="font-hand text-2xl text-gold-light">Candid Roll / 35mm</p>
          <h2 className="font-serif text-[clamp(1.6rem,4vw,2.35rem)] font-bold text-paper">
            Potongan Kecil Hari-Hari Kita
          </h2>
        </div>

        {/* Accessible Scroll Controls + Recap Story Trigger */}
        <div className="flex items-center gap-2">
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
            onClick={() => scrollByAmount(-280)}
            aria-label="Geser filmstrip ke kiri"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/30 bg-crimson-deep text-paper hover:bg-crimson-deep/80"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(280)}
            aria-label="Geser filmstrip ke kanan"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/30 bg-crimson-deep text-paper hover:bg-crimson-deep/80"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Black Cinema 35mm Filmstrip Container */}
      <div className="relative bg-[#161314] py-4 shadow-2xl border-y border-white/10">
        {/* Cute Ribbon Bow & Star Accents */}
        <RibbonBowArt className="pointer-events-none absolute -top-6 left-6 z-20 h-12 w-16 -rotate-6" />
        <StarSticker className="pointer-events-none absolute -top-4 right-8 z-20 h-8 w-8 rotate-12" />

        {/* Top Sprocket Holes */}
        <div
          aria-hidden="true"
          className="mb-3 flex justify-between gap-3 overflow-hidden px-3 opacity-80"
        >
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="h-3 w-5 shrink-0 rounded-[3px] bg-crimson/80" />
          ))}
        </div>

        {/* Scrollable Photo Frames */}
        <div
          ref={scrollerRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:px-8 py-1"
        >
          {frames.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenPhoto(item.id)}
              aria-label={`Buka frame ${idx + 1}: ${item.title}`}
              className="group relative w-[220px] sm:w-[250px] shrink-0 snap-center overflow-hidden rounded-lg border-2 border-[#2D282A] bg-[#221D1F] p-2 text-left transition-transform active:scale-[0.98]"
            >
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-gold-light/85">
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
          ))}
        </div>

        {/* Bottom Sprocket Holes */}
        <div
          aria-hidden="true"
          className="mt-3 flex justify-between gap-3 overflow-hidden px-3 opacity-80"
        >
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="h-3 w-5 shrink-0 rounded-[3px] bg-crimson/80" />
          ))}
        </div>
      </div>
    </section>
  );
}
