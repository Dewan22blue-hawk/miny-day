import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Heart, X } from 'lucide-react';
import type { MemoryItem } from '../../types/celebration';
import { CHAPTER_LABELS, createKeepsakePlaceholder } from '../../data/memories';
import { MemoryImage } from '../common/MemoryImage';
import { useAudioPlayer } from '../../context/AudioContext';

interface PhotoLightboxProps {
  items: MemoryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const LIKES_KEY = 'denny-rima-photo-hearts-v1';

function readLikes(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LIKES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function PhotoLightbox({ items, activeIndex, onClose, onNavigate }: PhotoLightboxProps) {
  const { playSfx } = useAudioPlayer();
  const [hearts, setHearts] = useState<Record<string, number>>(readLikes);
  const [burst, setBurst] = useState(false);

  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  const handleHeart = () => {
    if (!current) return;
    playSfx('chime');
    setBurst(true);
    window.setTimeout(() => setBurst(false), 450);
    setHearts((prev) => {
      const next = { ...prev, [current.id]: (prev[current.id] ?? 0) + 1 };
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in private browsing
      }
      return next;
    });
  };

  const handleDownload = () => {
    if (!current) return;
    const link = document.createElement('a');
    link.href = current.photoUrl;
    link.download = `${current.id}-${current.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    link.onerror = () => {
      link.href = createKeepsakePlaceholder(current);
    };
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      {isOpen && current && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto kenangan: ${current.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-paper-border bg-paper text-ink shadow-2xl md:flex-row"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup tampilan foto"
              className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-ink/85 text-paper hover:bg-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Swipeable Image Stage */}
            <motion.div
              key={current.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) {
                  onNavigate((activeIndex + 1) % items.length);
                } else if (info.offset.x > 60) {
                  onNavigate((activeIndex - 1 + items.length) % items.length);
                }
              }}
              className="relative flex flex-1 items-center justify-center bg-ink/95 p-4 sm:p-6 select-none"
            >
              <MemoryImage
                item={current}
                loading="eager"
                className="max-h-[52dvh] md:max-h-[78dvh] w-auto max-w-full rounded-xl object-contain shadow-polaroid"
              />

              {/* Prev / Next Buttons (Accessible alternative to swipe) */}
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
                    aria-label="Foto sebelumnya"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate((activeIndex + 1) % items.length)}
                    aria-label="Foto berikutnya"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-paper hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </motion.div>

            {/* Caption & Actions Panel */}
            <div className="flex w-full flex-col justify-between gap-4 overflow-y-auto p-5 sm:p-6 md:w-80">
              <div>
                <p className="text-xs font-semibold text-crimson">
                  {CHAPTER_LABELS[current.chapter]}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-ink">{current.title}</h3>
                <p className="mt-0.5 font-hand text-lg text-ink-muted">{current.date}</p>
                <p className="mt-4 text-sm leading-relaxed text-ink">{current.story}</p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-paper-border pt-4">
                <button
                  type="button"
                  onClick={handleHeart}
                  className="relative flex min-h-[44px] items-center gap-2 rounded-xl bg-crimson px-4 py-2 text-sm font-semibold text-paper transition-opacity active:opacity-85"
                >
                  <Heart
                    className={`h-4 w-4 transition-transform ${burst ? 'scale-125 fill-gold-light text-gold-light' : 'fill-paper'}`}
                    aria-hidden="true"
                  />
                  <span>Suka ({(hearts[current.id] ?? 0) + 1})</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  aria-label="Unduh foto ini"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-paper-border bg-paper-aged px-3.5 py-2 text-sm font-medium text-ink hover:bg-paper-border/60"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
