import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CHAPTER_LABELS } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import type { MuseumExhibitPlacement } from './museumLayout';

interface ExhibitModalProps {
  exhibits: MuseumExhibitPlacement[];
  exhibit: MuseumExhibitPlacement | null;
  onClose: () => void;
  onSelect: (exhibit: MuseumExhibitPlacement) => void;
}

export function ExhibitModal({ exhibits, exhibit, onClose, onSelect }: ExhibitModalProps) {
  useEffect(() => {
    if (!exhibit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exhibit, onClose]);

  const currentIdx = exhibit
    ? exhibits.findIndex((item) => item.memory.id === exhibit.memory.id)
    : -1;

  const go = (step: number) => {
    if (currentIdx < 0 || exhibits.length === 0) return;
    const nextIdx = (currentIdx + step + exhibits.length) % exhibits.length;
    onSelect(exhibits[nextIdx]);
  };

  return (
    <AnimatePresence>
      {exhibit && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Plakat museum: ${exhibit.memory.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-museum-brass bg-paper text-ink shadow-2xl md:flex-row"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup plakat foto"
              className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-museum-ink text-paper hover:bg-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-1 items-center justify-center bg-museum-ink p-4 sm:p-6">
              <MemoryImage
                item={exhibit.memory}
                loading="eager"
                className="max-h-[46dvh] md:max-h-[72dvh] w-auto max-w-full rounded-lg border-4 border-museum-brass/80 object-contain shadow-polaroid"
              />
            </div>

            <div className="flex w-full flex-col justify-between gap-4 overflow-y-auto p-5 sm:p-6 md:w-80">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-crimson">
                  {CHAPTER_LABELS[exhibit.memory.chapter]}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
                  {exhibit.memory.title}
                </h2>
                <p className="mt-0.5 font-hand text-xl text-gold-deep">{exhibit.memory.date}</p>
                <div className="my-3 h-px w-12 bg-museum-brass" />
                <p className="text-sm leading-relaxed text-ink">{exhibit.memory.story}</p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-paper-border pt-4">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-paper-border bg-paper-aged px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-border/60"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Sebelumnya</span>
                </button>
                <span className="font-mono text-xs text-ink-muted">
                  {currentIdx + 1}/{exhibits.length}
                </span>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-paper-border bg-paper-aged px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-border/60"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
