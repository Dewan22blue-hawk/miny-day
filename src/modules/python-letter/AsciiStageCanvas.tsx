import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ASCII_ENVELOPE_SEALED, PYTHON_LOVE_LETTER_TEXT } from './pythonScriptData';
import { AsciiCakeCanvas } from './AsciiCakeCanvas';
import { useAudioPlayer } from '../../context/AudioContext';

const SingleRose3DCanvas = lazy(() => import('./SingleRose3DCanvas'));

interface AsciiStageCanvasProps {
  stage: 1 | 2 | 3 | 4;
  isPlaying: boolean;
  onAdvanceStage: (next: 1 | 2 | 3 | 4) => void;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  color: string;
}

export function AsciiStageCanvas({ stage, isPlaying, onAdvanceStage }: AsciiStageCanvasProps) {
  const { playSfx } = useAudioPlayer();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [typedCount, setTypedCount] = useState(0);
  const onAdvanceRef = useRef(onAdvanceStage);
  onAdvanceRef.current = onAdvanceStage;

  // Reset typewriter when entering/leaving Stage 2
  useEffect(() => {
    if (stage !== 2) {
      setTypedCount(0);
    }
  }, [stage]);

  // Rock-solid typewriter interval in Stage 2 (immune to 60fps audio clock re-renders)
  useEffect(() => {
    if (stage !== 2 || !isPlaying) return;
    if (typedCount >= PYTHON_LOVE_LETTER_TEXT.length) return;

    const interval = window.setInterval(() => {
      setTypedCount((c) => {
        if (c >= PYTHON_LOVE_LETTER_TEXT.length) {
          window.clearInterval(interval);
          return c;
        }
        return Math.min(PYTHON_LOVE_LETTER_TEXT.length, c + 2);
      });
    }, 30);

    return () => window.clearInterval(interval);
  }, [stage, isPlaying, typedCount >= PYTHON_LOVE_LETTER_TEXT.length]);

  // Auto-advance to Stage 3 once the love letter finishes typing
  useEffect(() => {
    if (stage !== 2 || !isPlaying) return;
    if (typedCount < PYTHON_LOVE_LETTER_TEXT.length) return;

    const t = window.setTimeout(() => {
      onAdvanceRef.current(3);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [stage, isPlaying, typedCount >= PYTHON_LOVE_LETTER_TEXT.length]);

  // Background drifting petals for Stage 1 & 2
  useEffect(() => {
    if (stage !== 1 && stage !== 2) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.clientWidth || 360;
    let height = canvas.clientHeight || 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 360;
      height = canvas.clientHeight || 420;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const petals: Petal[] = Array.from({ length: 22 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 14,
      vy: 14 + Math.random() * 20,
      size: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.4,
      alpha: 0.25 + Math.random() * 0.4,
      color: Math.random() > 0.45 ? '#E63956' : '#FF7AA8',
    }));

    let elapsed = 0;
    let lastTime = performance.now();
    window.addEventListener('resize', resize);

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (isPlaying) elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (const p of petals) {
        if (isPlaying) {
          p.x += (p.vx + Math.sin(elapsed + p.rot) * 8) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > height + 14) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x < -14) p.x = width + 14;
          if (p.x > width + 14) p.x = -14;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [stage, isPlaying]);

  // Stage 3: Single-Stem 3D Zoomable Micro-ASCII Rose (mounted only while active for iPhone GPU safety!)
  if (stage === 3) {
    return (
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center bg-[#050507] text-center">
            <div>
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-roseCode border-t-transparent" />
              <p className="mt-3 font-mono text-xs text-roseCode-muted">
                Memuat Mawar ASCII 3D...
              </p>
            </div>
          </div>
        }
      >
        <SingleRose3DCanvas
          isPlaying={isPlaying}
          onNextStage={() => onAdvanceStage(4)}
        />
      </Suspense>
    );
  }

  // Stage 4: Interactive Rub-to-Blow ASCII Birthday Cake "22"
  if (stage === 4) {
    return <AsciiCakeCanvas isPlaying={isPlaying} />;
  }

  // Stages 1 & 2: Sealed ASCII Envelope & Cream Typewriter Note
  return (
    <div className="relative flex flex-1 min-h-0 flex-col items-center justify-center overflow-hidden px-3 py-4">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div className="relative z-10 mb-3 text-center">
        <p className="font-mono text-xs sm:text-sm text-roseCode">
          coded a love letter in Python for Rima Maharani, S.Kep.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.div
            key="stage-1"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => {
                playSfx('envelope');
                onAdvanceStage(2);
              }}
              aria-label="Ketuk segel hati ASCII untuk membuka surat cinta Python"
              className="group relative rounded-2xl border border-roseCode/25 bg-obsidian-panel/75 px-3 py-4 sm:px-6 sm:py-5 text-left transition-colors hover:border-roseCode/60"
            >
              <pre className="font-mono text-[clamp(8.5px,2.2vw,13.5px)] leading-[1.35] text-roseCode-ivory select-none">
                {ASCII_ENVELOPE_SEALED.map((line, i) => {
                  const isHeartLine = i >= 6 && i <= 10;
                  return (
                    <span
                      key={i}
                      className={
                        isHeartLine
                          ? 'block text-roseCode-crimson drop-shadow-[0_0_8px_rgba(230,57,86,0.8)]'
                          : 'block'
                      }
                    >
                      {line}
                    </span>
                  );
                })}
              </pre>
              <span className="mt-3 block text-center font-mono text-xs text-roseCode">
                [ ketuk segel hati untuk membuka ]
              </span>
            </button>
          </motion.div>
        )}

        {stage === 2 && (
          <motion.div
            key="stage-2"
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.92 }}
            transition={{ duration: 0.4 }}
            className="paper-grain relative z-10 w-full max-w-lg rounded-2xl border border-gold/50 p-5 sm:p-7 text-ink shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-paper-border pb-2.5">
              <span className="font-hand text-xl font-bold text-crimson">
                Untuk Rima Maharani, S.Kep.
              </span>
              <span className="font-mono text-[11px] text-ink-muted">06 Januari</span>
            </div>

            <p className="mt-4 min-h-[110px] font-sans text-sm sm:text-base leading-relaxed text-ink">
              {PYTHON_LOVE_LETTER_TEXT.slice(0, typedCount)}
              {typedCount < PYTHON_LOVE_LETTER_TEXT.length && (
                <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-crimson align-middle" />
              )}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {typedCount < PYTHON_LOVE_LETTER_TEXT.length ? (
                <button
                  type="button"
                  onClick={() => setTypedCount(PYTHON_LOVE_LETTER_TEXT.length)}
                  className="min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold text-crimson hover:bg-crimson/10"
                >
                  Tampilkan langsung
                </button>
              ) : (
                <span className="font-hand text-xl text-crimson">Selalu sayang kamu, Denny</span>
              )}
              <button
                type="button"
                onClick={() => {
                  playSfx('chime');
                  onAdvanceStage(3);
                }}
                className="min-h-[44px] rounded-xl bg-crimson px-4 py-2 text-xs font-semibold text-paper hover:bg-crimson-bright"
              >
                Lihat Mawar 3D
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
