import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MoveHorizontal, Pause, Play } from 'lucide-react';
import { GLOW_UP_PAIRS } from '../../data/photoManifest';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { CelebrationCardFrame, HandDrawnTitleAccent } from '../../modules/scrapbook/CelebrationEffects';

interface RimaGlowUpTransitionProps {
  compact?: boolean;
  onDarkSurface?: boolean;
}

const MORPH_DURATION_MS = 5200;

export function RimaGlowUpTransition({
  compact = false,
}: RimaGlowUpTransitionProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();

  const [pairIdx, setPairIdx] = useState(0);
  const [mode, setMode] = useState<'slider' | 'morph'>('slider');
  const [splitPct, setSplitPct] = useState(50);
  const [morphPlaying, setMorphPlaying] = useState(true);
  const [morphProgress, setMorphProgress] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const pairs = GLOW_UP_PAIRS;
  const active = pairs[pairIdx] ?? pairs[0];

  // Auto-Morph Remotion-style Ken Burns timeline (0 -> 1 per pair)
  useEffect(() => {
    if (mode !== 'morph' || !morphPlaying || prefersReducedMotion || pairs.length === 0) return;

    let rafId = 0;
    let startTs = performance.now() - morphProgress * MORPH_DURATION_MS;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      if (elapsed >= MORPH_DURATION_MS) {
        setMorphProgress(0);
        setPairIdx((prev) => (prev + 1) % pairs.length);
        startTs = now;
      } else {
        setMorphProgress(elapsed / MORPH_DURATION_MS);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, morphPlaying, pairIdx, prefersReducedMotion, pairs.length]);

  if (!active) return null;

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  };

  // Smooth cross-dissolve curve for Auto-Morph mode (0..0.38 = before, 0.38..0.64 = blend, 0.64..1 = after)
  const blendFactor =
    morphProgress < 0.34
      ? 0
      : morphProgress > 0.68
        ? 1
        : (morphProgress - 0.34) / 0.34;
  const flashOpacity =
    morphProgress > 0.44 && morphProgress < 0.58
      ? Math.sin(((morphProgress - 0.44) / 0.14) * Math.PI) * 0.42
      : 0;

  return (
    <section
      id="scrapbook-glowup"
      aria-label="Transisi Rima Cilik ke Rima Dewasa"
      className={compact ? 'mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12' : 'w-full py-6'}
    >
      <CelebrationCardFrame theme="birthday" showBunting={compact}>
        <div className="paper-grain rounded-3xl border-2 border-gold/45 p-5 sm:p-8 text-ink shadow-paper">
          {/* Header & Mode Switcher */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-hand text-2xl font-bold text-crimson">
                Then &amp; Now / 22nd Glow-Up
              </p>
              <HandDrawnTitleAccent color="#C99A45" className="mt-0.5 w-32 h-2" />
              <h2 className="font-serif text-[clamp(1.6rem,4vw,2.3rem)] font-bold leading-tight text-ink">
                Dari Rima Cilik ke Rima Maharani, S.Kep.
              </h2>
            </div>

          <div
            role="group"
            aria-label="Mode tampilan transisi masa kecil ke dewasa"
            className="flex items-center gap-1 rounded-full border border-paper-border bg-paper-aged p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setMode('slider');
              }}
              aria-pressed={mode === 'slider'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'slider' ? 'bg-crimson text-paper shadow-sm' : 'text-ink hover:bg-paper'
              }`}
            >
              <MoveHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Geser Banding</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setMorphProgress(0);
                setMorphPlaying(true);
                setMode('morph');
              }}
              aria-pressed={mode === 'morph'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'morph' ? 'bg-crimson text-paper shadow-sm' : 'text-ink hover:bg-paper'
              }`}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auto-Morph</span>
            </button>
          </div>
        </div>

        {/* Main Split Content */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Interactive Photo Stage */}
          <div className="md:col-span-7">
            <div
              ref={stageRef}
              onPointerDown={(e) => {
                if (mode !== 'slider') return;
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (mode !== 'slider' || !draggingRef.current) return;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
              }}
              className={`relative mx-auto aspect-[4/5] max-h-[500px] w-full max-w-[420px] overflow-hidden rounded-2xl border-2 border-paper-border bg-ink shadow-polaroid select-none ${
                mode === 'slider' ? 'cursor-ew-resize touch-none' : ''
              }`}
            >
              {mode === 'slider' ? (
                <>
                  {/* Base Layer: Rima Dewasa (After) */}
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={active.afterUrl}
                      src={active.afterUrl}
                      alt={active.afterLabel}
                      initial={{ opacity: 0.4 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.4 }}
                      transition={{ duration: 0.25 }}
                      className="absolute inset-0 h-full w-full object-cover object-top pointer-events-none"
                    />
                  </AnimatePresence>

                  {/* Clipped Layer: Rima Cilik (Before) */}
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                  >
                    <img
                      src={active.beforeUrl}
                      alt={active.beforeLabel}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  {/* Labels */}
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-[11px] font-semibold text-gold-light">
                    {active.beforeLabel}
                  </span>
                  <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-crimson/90 px-3 py-1 font-mono text-[11px] font-semibold text-paper">
                    {active.afterLabel}
                  </span>

                  {/* Divider Handle Line */}
                  <div
                    className="pointer-events-none absolute inset-y-0 z-10 w-[3px] -translate-x-1/2 bg-paper shadow-lg"
                    style={{ left: `${splitPct}%` }}
                  >
                    <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-paper bg-crimson text-paper shadow-xl">
                      <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Auto-Morph Layer 1: Rima Cilik (gentle Ken Burns zoom-in) */}
                  <img
                    src={active.beforeUrl}
                    alt={active.beforeLabel}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                    style={{
                      transform: `scale(${1.0 + morphProgress * 0.09})`,
                      opacity: 1 - blendFactor,
                    }}
                  />
                  {/* Auto-Morph Layer 2: Rima Dewasa (gentle zoom-settle) */}
                  <img
                    src={active.afterUrl}
                    alt={active.afterLabel}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                    style={{
                      transform: `scale(${1.08 - morphProgress * 0.06})`,
                      opacity: blendFactor,
                    }}
                  />
                  {/* Warm Light Flash on Transition Peak */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#FAF0DC]"
                    style={{ opacity: flashOpacity }}
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-paper">
                    <p className="font-mono text-[11px] font-semibold text-gold-light">
                      {blendFactor < 0.5 ? active.beforeLabel : active.afterLabel}
                    </p>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-gold-light"
                        style={{ width: `${Math.round(morphProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Accessible Range Slider Fallback (Keyboard & Screen Readers) */}
            {mode === 'slider' && (
              <div className="mx-auto mt-3 flex max-w-[420px] items-center gap-3 px-1">
                <span className="font-mono text-[11px] font-semibold text-ink-muted shrink-0">
                  Cilik
                </span>
                <input
                  type="range"
                  min={4}
                  max={96}
                  value={Math.round(splitPct)}
                  aria-label="Geser perbandingan Rima Cilik ke Rima Dewasa"
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="h-2 w-full accent-crimson cursor-pointer"
                />
                <span className="font-mono text-[11px] font-semibold text-crimson shrink-0">
                  Dewasa
                </span>
              </div>
            )}

            {mode === 'morph' && (
              <div className="mx-auto mt-3 flex max-w-[420px] items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setMorphPlaying((p) => !p)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-crimson px-5 py-2 text-xs font-bold text-paper shadow-sm active:opacity-85"
                >
                  {morphPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{morphPlaying ? 'Jeda Transisi' : 'Putar Transisi'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Story Copy & Pair Picker */}
          <div className="space-y-4 md:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <span className="inline-block rounded-full bg-crimson/10 px-3 py-1 font-mono text-[11px] font-semibold text-crimson">
                  Transisi {pairIdx + 1} / {pairs.length}
                </span>
                <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-bold leading-snug text-ink">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-ink">
                  {active.caption}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="space-y-2 pt-2">
              <p className="font-mono text-[11px] font-semibold text-ink-muted">
                Pilih pasangan transisi:
              </p>
              {pairs.map((p, idx) => {
                const isSelected = idx === pairIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      setPairIdx(idx);
                      setMorphProgress(0);
                      setSplitPct(50);
                    }}
                    className={`flex min-h-[56px] w-full items-center gap-3 rounded-2xl border p-2 text-left transition-colors ${
                      isSelected
                        ? 'border-crimson bg-crimson/10 text-ink'
                        : 'border-paper-border bg-paper-aged/60 text-ink hover:bg-paper-aged'
                    }`}
                  >
                    <div className="flex shrink-0 -space-x-2">
                      <img
                        src={p.beforeUrl}
                        alt=""
                        aria-hidden="true"
                        className="h-10 w-10 rounded-full border-2 border-paper object-cover object-top"
                      />
                      <img
                        src={p.afterUrl}
                        alt=""
                        aria-hidden="true"
                        className="h-10 w-10 rounded-full border-2 border-crimson object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs sm:text-sm font-bold leading-tight">
                        {p.title}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {p.beforeLabel} ke {p.afterLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </CelebrationCardFrame>
    </section>
  );
}
