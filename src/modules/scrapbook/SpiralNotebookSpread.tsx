import { motion } from 'framer-motion';
import { CELEBRATION_META, MEMORIES, SCRAPBOOK_LETTERS } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import { Cupcake22Art, NursingGradBadgeArt, StarSticker } from './ScrapbookArt';

interface SpiralNotebookSpreadProps {
  onOpenPhoto: (memoryId: string) => void;
}

const RINGS_DESKTOP = Array.from({ length: 11 }, (_, i) => i);
const RINGS_MOBILE = Array.from({ length: 8 }, (_, i) => i);

export function SpiralNotebookSpread({ onOpenPhoto }: SpiralNotebookSpreadProps) {
  const letter = SCRAPBOOK_LETTERS.birthday;
  const featuredPhoto = MEMORIES[0];

  return (
    <section
      id="scrapbook-notebook"
      aria-label="Buku catatan spiral ulang tahun ke-22 Rima Maharani"
      className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="relative rounded-3xl border border-paper-border/80 bg-paper shadow-paper">
        {/* Top Spiral Rings (Mobile / iPhone Portrait top-bound notepad) */}
        <div
          aria-hidden="true"
          className="flex items-center justify-evenly px-6 -mt-3 mb-1 md:hidden"
        >
          {RINGS_MOBILE.map((r) => (
            <div key={r} className="flex flex-col items-center">
              <div className="h-6 w-2.5 rounded-full border-2 border-ink/70 bg-gradient-to-b from-paper-aged to-ink/30 shadow-sm" />
              <div className="-mt-1 h-2.5 w-2.5 rounded-full bg-crimson-deep/75" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Page: Celebratory Birthday & S.Kep. Greeting */}
          <div className="paper-grain notebook-lines relative rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none p-6 sm:p-8 md:p-10 md:pr-12 text-ink">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-hand text-xl text-crimson font-bold">{letter.tag}</span>
              <span className="rounded-full bg-gold-deep/10 px-3 py-1 text-xs font-semibold text-gold-deep">
                {CELEBRATION_META.birthDate}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <Cupcake22Art className="h-16 w-16 shrink-0" />
              <div>
                <p className="font-hand text-2xl text-gold-deep leading-none">
                  Turning {CELEBRATION_META.birthdayAge}!
                </p>
                <h2 className="mt-1 font-serif text-[clamp(1.65rem,4vw,2.35rem)] font-bold leading-tight text-ink">
                  {letter.heading}
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-4 text-sm sm:text-base leading-relaxed text-ink">
              {letter.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-paper-border pt-4">
              <div>
                <p className="font-hand text-2xl text-crimson">{letter.signature}</p>
                <p className="text-xs text-ink-muted">
                  {CELEBRATION_META.currentTitle} / Calon {CELEBRATION_META.futureTitle}
                </p>
              </div>
              <NursingGradBadgeArt className="h-14 w-16 shrink-0" />
            </div>
          </div>

          {/* Center Metallic Spiral Spine (Tablet & Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col justify-between md:flex"
          >
            {RINGS_DESKTOP.map((r) => (
              <div key={r} className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-crimson-deep/65" />
                <span className="h-2.5 w-8 rounded-full border border-ink/60 bg-gradient-to-r from-ink/40 via-paper to-ink/45 shadow-sm" />
                <span className="h-2.5 w-2.5 rounded-full bg-crimson-deep/65" />
              </div>
            ))}
          </div>

          {/* Right Page: Tilted Polaroid with Washi Tape & Star Stickers */}
          <div className="paper-grain relative flex flex-col items-center justify-center rounded-b-3xl md:rounded-r-3xl md:rounded-bl-none border-t md:border-t-0 md:border-l border-paper-border p-6 sm:p-8 md:p-10 md:pl-12">
            <div className="relative w-full max-w-[300px]">
              {/* Washi Tape */}
              <div
                aria-hidden="true"
                className="absolute -top-3 left-1/2 z-20 h-7 w-28 -translate-x-1/2 -rotate-2 rounded-sm bg-gold-light/75 shadow-sm"
              />

              {/* Star Stickers */}
              <StarSticker className="absolute -left-4 top-10 z-20 h-8 w-8 -rotate-12" />
              <StarSticker className="absolute -right-3 bottom-12 z-20 h-7 w-7 rotate-12" fill="#C94452" />

              {/* Polaroid Button */}
              <motion.button
                type="button"
                whileHover={{ y: -6, rotate: 0 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenPhoto(featuredPhoto.id)}
                aria-label={`Perbesar foto ${featuredPhoto.title}`}
                className="w-full rotate-2 rounded-md border border-paper-border bg-white p-3 pb-7 text-left shadow-polaroid transition-shadow hover:shadow-polaroid-lift"
              >
                <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-paper-aged">
                  <MemoryImage item={featuredPhoto} loading="eager" className="h-full w-full object-cover" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
                  <p className="font-hand text-3xl font-bold text-crimson">I love you!</p>
                  <span className="font-hand text-lg text-ink-muted">06.01</span>
                </div>
                <p className="px-1 text-xs text-ink-muted">Ketuk foto untuk baca ceritanya</p>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
