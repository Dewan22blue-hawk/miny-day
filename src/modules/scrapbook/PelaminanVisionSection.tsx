import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartHandshake, Sparkles, Users, ZoomIn } from 'lucide-react';
import { PELAMINAN_VISION } from '../../data/memories';

interface PelaminanVisionSectionProps {
  onOpenPhoto: (memoryId: string) => void;
}

export function PelaminanVisionSection({ onOpenPhoto }: PelaminanVisionSectionProps) {
  const [merged, setMerged] = useState(true);

  return (
    <section
      aria-label="Harapan dan doa Bismillah Pelaminan 2029 atau 2030"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="paper-grain relative overflow-hidden rounded-3xl border-2 border-gold-light/60 bg-paper p-6 text-ink shadow-paper sm:p-9">
        {/* Subtle Gold Corner Marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-gold/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-gold/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-gold/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-gold/60"
        />

        {/* Header + Mode Switcher */}
        <div className="flex flex-col gap-4 border-b border-paper-border/80 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold-light/20 px-3.5 py-1 text-xs font-bold text-gold-deep">
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{PELAMINAN_VISION.badge}</span>
              <span aria-hidden="true">/</span>
              <span>{PELAMINAN_VISION.targetYear}</span>
            </div>
            <h2 className="mt-3 font-serif text-[clamp(1.6rem,3.6vw,2.35rem)] font-bold leading-tight text-ink">
              {PELAMINAN_VISION.heading}
            </h2>
            <p className="mt-1 font-hand text-2xl text-crimson">
              {PELAMINAN_VISION.subheading}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Tampilan pas foto biru"
            className="flex w-full rounded-2xl border border-paper-border bg-paper-aged p-1 sm:inline-flex sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={merged}
              onClick={() => setMerged(true)}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:flex-initial ${
                merged
                  ? 'bg-crimson text-paper shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bersama 2029/2030</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!merged}
              onClick={() => setMerged(false)}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:flex-initial ${
                !merged
                  ? 'bg-crimson text-paper shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dua Pas Foto</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="mt-7 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Interactive Pas Foto Biru Stage */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {merged ? (
                <motion.div
                  key="merged-portrait"
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-lg"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPhoto('mem-13')}
                    aria-label="Perbesar pas foto biru Denny dan Rima"
                    className="group relative block w-full rounded-2xl border-2 border-gold/65 bg-white p-3 pb-5 text-left shadow-polaroid transition-shadow hover:shadow-polaroid-lift"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0A3490]">
                      <img
                        src={PELAMINAN_VISION.togetherPhotoUrl}
                        alt="Pas foto background biru kemeja putih Denny dan Rima Maharani"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Perbesar</span>
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
                      <p className="font-hand text-2xl font-bold text-ink sm:text-3xl">
                        {PELAMINAN_VISION.togetherLabel}
                      </p>
                      <span className="rounded-full bg-crimson/10 px-3 py-0.5 font-mono text-[11px] font-bold text-crimson">
                        Target {PELAMINAN_VISION.targetYear}
                      </span>
                    </div>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="split-portraits"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="rounded-2xl border border-paper-border bg-white p-2.5 pb-4 shadow-polaroid">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0A3490]">
                      <img
                        src={PELAMINAN_VISION.rimaPhotoUrl}
                        alt="Pas foto background biru kemeja putih Rima Maharani"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-2.5 px-1 font-hand text-xl font-bold text-ink">
                      {PELAMINAN_VISION.rimaLabel}
                    </p>
                    <p className="px-1 text-xs text-ink-muted">Calon Ns. kesayanganku</p>
                  </div>

                  <div className="rounded-2xl border border-paper-border bg-white p-2.5 pb-4 shadow-polaroid">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0A3490]">
                      <img
                        src={PELAMINAN_VISION.dennyPhotoUrl}
                        alt="Pas foto background biru kemeja putih Denny"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-2.5 px-1 font-hand text-xl font-bold text-ink">
                      {PELAMINAN_VISION.dennyLabel}
                    </p>
                    <p className="px-1 text-xs text-ink-muted">Yang selalu doain kamu</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Heartfelt Intention & Prayer */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-paper-border bg-paper-aged/75 p-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-crimson">
                Niat &amp; Harapan Kita
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-ink sm:text-base">
                {PELAMINAN_VISION.message}
              </p>
              <p className="mt-4 font-hand text-2xl font-bold text-crimson">
                {PELAMINAN_VISION.dua}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMerged((prev) => !prev)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-crimson px-5 py-3 text-sm font-bold text-paper shadow-md transition-colors hover:bg-crimson-dark active:opacity-90"
            >
              <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {merged
                  ? 'Lihat Dua Foto Terpisah'
                  : 'Satukan Doa ke 2029/2030'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
