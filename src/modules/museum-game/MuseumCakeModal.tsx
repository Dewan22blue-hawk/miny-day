import { useEffect, useRef, useState } from 'react';
import { Cake, Flame, RotateCcw, Scissors, Sparkles, Wind, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface MuseumCakeModalProps {
  open: boolean;
  candlesLit: boolean;
  cakeSliced: boolean;
  onBlowCandles: () => void;
  onSliceCake: () => void;
  onResetCake: () => void;
  onClose: () => void;
}

export function MuseumCakeModal({
  open,
  candlesLit,
  cakeSliced,
  onBlowCandles,
  onSliceCake,
  onResetCake,
  onClose,
}: MuseumCakeModalProps) {
  const [blowProgress, setBlowProgress] = useState(0);
  const [sliceProgress, setSliceProgress] = useState(0);
  const isSwipingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    setBlowProgress(candlesLit ? 0 : 100);
    setSliceProgress(cakeSliced ? 100 : 0);
  }, [open, candlesLit, cakeSliced]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCompleteBlow = () => {
    if (!candlesLit) return;
    setBlowProgress(100);
    onBlowCandles();
  };

  const handleCompleteSlice = () => {
    if (candlesLit || cakeSliced) return;
    setSliceProgress(100);
    onSliceCake();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isSwipingRef.current) return;
    const prev = lastPosRef.current;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    if (!prev) return;

    const delta = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
    if (delta < 2) return;

    if (candlesLit) {
      setBlowProgress((p) => {
        const next = Math.min(100, p + delta * 0.42);
        if (next >= 100) {
          onBlowCandles();
        }
        return next;
      });
    } else if (!cakeSliced) {
      setSliceProgress((p) => {
        const next = Math.min(100, p + delta * 0.48);
        if (next >= 100) {
          onSliceCake();
        }
        return next;
      });
    }
  };

  const stageTitle = candlesLit
    ? 'Langkah 1: Tiup Lilin Ulang Tahun ke-22'
    : !cakeSliced
      ? 'Langkah 2: Potong Kue Pertama'
      : 'Selamat Ulang Tahun ke-22, Rima Maharani!';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Kue Ulang Tahun ke-22 di Museum Galeri Denara"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-gold-light/50 bg-paper p-5 text-ink shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal kue"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-paper-aged text-ink hover:bg-crimson hover:text-paper"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="pr-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson/10 px-3 py-1 font-mono text-[11px] font-bold uppercase text-crimson">
                <Cake className="h-3.5 w-3.5" aria-hidden="true" />
                Pedestal Atrium DENARA
              </span>
              <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
                {stageTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {candlesLit
                  ? 'Usap area api lilin di bawah atau tekan tombol Tiup Lilin sambil bikin wish buat umur 22 kamu.'
                  : !cakeSliced
                    ? 'Lilin sudah padam! Sekarang usap kue dari atas ke bawah atau tekan tombol Potong Kue.'
                    : 'Potongan pertama khusus buat calon Ns. Rima Maharani, S.Kep. Semoga semua doamu tahun ini terwujud.'}
              </p>
            </div>

            {/* Interactive Cake Stage */}
            <div
              onPointerDown={(e) => {
                isSwipingRef.current = true;
                lastPosRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerUp={() => {
                isSwipingRef.current = false;
                lastPosRef.current = null;
              }}
              onPointerLeave={() => {
                isSwipingRef.current = false;
                lastPosRef.current = null;
              }}
              onPointerMove={handlePointerMove}
              className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-paper-border bg-gradient-to-b from-[#2A1115] via-[#4A1820] to-[#231014] px-4 py-6 text-paper select-none touch-none"
            >
              {/* Candles Row */}
              <div className="flex items-end gap-5">
                {[-1, 0, 1].map((idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="relative flex h-8 w-6 items-center justify-center">
                      {candlesLit ? (
                        <motion.div
                          animate={{
                            scaleY: [1, 1.18, 0.94, 1.1],
                            scaleX: [1, 0.9, 1.08, 1],
                            opacity: Math.max(0.25, 1 - blowProgress / 115),
                          }}
                          transition={{ repeat: Infinity, duration: 0.7 + idx * 0.12 }}
                          className="h-6 w-3.5 rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_16px_rgba(255,210,80,0.95)]"
                        />
                      ) : (
                        <motion.span
                          initial={{ opacity: 0.8, y: 0 }}
                          animate={{ opacity: 0, y: -14 }}
                          transition={{ duration: 1.4 }}
                          className="text-xs text-paper/60"
                        >
                          ~
                        </motion.span>
                      )}
                    </div>
                    <div className="h-8 w-2.5 rounded-t-sm bg-gradient-to-b from-amber-200 to-rose-300 shadow-sm" />
                  </div>
                ))}
              </div>

              {/* Top Tier with "22" */}
              <div className="relative flex h-12 w-36 items-center justify-center rounded-t-2xl border-b-4 border-rose-300/70 bg-gradient-to-b from-[#FFFDF9] to-[#F7E9DC] shadow-md">
                <span className="font-serif text-lg font-bold text-crimson">22</span>
                {!candlesLit && !cakeSliced && (
                  <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-crimson/70"
                  />
                )}
              </div>

              {/* Bottom Tier + Cut Slice Visual */}
              <div className="relative flex items-center justify-center">
                <div className="h-14 w-52 rounded-t-2xl rounded-b-lg border-b-4 border-amber-300/50 bg-gradient-to-b from-[#FADADD] to-[#E99AA8] shadow-lg" />
                {cakeSliced && (
                  <motion.div
                    initial={{ x: 0, y: 0, rotate: 0, opacity: 0 }}
                    animate={{ x: 26, y: 6, rotate: 8, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                    className="ml-2 flex h-12 w-14 flex-col items-center justify-center rounded-lg border border-gold-light/70 bg-paper text-crimson shadow-xl"
                  >
                    <span className="font-hand text-xs font-bold">For Rima</span>
                    <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  </motion.div>
                )}
              </div>

              {/* Gold Stand */}
              <div className="h-2.5 w-60 rounded-full bg-gradient-to-r from-amber-600 via-gold-light to-amber-600 shadow-md" />

              {/* Progress Indicator */}
              {(candlesLit || !cakeSliced) && (
                <div className="mt-4 w-full max-w-[220px]">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-gold-light transition-all duration-150"
                      style={{ width: `${candlesLit ? blowProgress : sliceProgress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-center font-mono text-[10px] text-paper/75">
                    {candlesLit
                      ? `Usap lilin: ${Math.round(blowProgress)}%`
                      : `Potong kue: ${Math.round(sliceProgress)}%`}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {candlesLit ? (
                <button
                  type="button"
                  onClick={handleCompleteBlow}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-crimson px-4 py-3 text-sm font-bold text-paper shadow-md hover:bg-crimson-dark"
                >
                  <Wind className="h-4 w-4" aria-hidden="true" />
                  <span>Tiup Lilin Sekarang</span>
                </button>
              ) : !cakeSliced ? (
                <button
                  type="button"
                  onClick={handleCompleteSlice}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gold px-4 py-3 text-sm font-bold text-ink shadow-md hover:opacity-95"
                >
                  <Scissors className="h-4 w-4" aria-hidden="true" />
                  <span>Potong Kue Pertama</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onResetCake}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-paper-border bg-paper-aged px-4 py-2.5 text-xs font-bold text-ink hover:bg-white"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Nyalakan Lilin Lagi</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-crimson px-4 py-2.5 text-xs font-bold text-paper shadow-md hover:bg-crimson-dark"
                  >
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>Kembali Jalan-Jalan</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
