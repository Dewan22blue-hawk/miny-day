import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ASCII_ENVELOPE_SEALED, PYTHON_LOVE_LETTER_TEXT } from './pythonScriptData';
import { useAudioPlayer } from '../../context/AudioContext';

interface AsciiStageCanvasProps {
  stage: 1 | 2 | 3;
  isPlaying: boolean;
  onAdvanceStage: (next: 1 | 2 | 3) => void;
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

interface RoseParticle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  tz: number;
  char: string;
  color: string;
  phase: number;
}

const GLYPHS = 'iloveyourima';

function buildRoseTargets(cx: number, cy: number, scale: number): RoseParticle[] {
  const pts: RoseParticle[] = [];
  let idx = 0;

  // Multi-layered rose bloom (polar rose + spiral layers)
  const layers = 5;
  for (let l = 0; l < layers; l++) {
    const count = 42 + l * 26;
    const baseR = (0.2 + l * 0.21) * scale;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const petalWave = 1 + 0.32 * Math.sin(5 * t + l * 1.1) + 0.14 * Math.cos(3 * t - l);
      const r = baseR * petalWave;
      const tx = cx + Math.cos(t) * r;
      const ty = cy - scale * 0.34 + Math.sin(t) * r * 0.82 - l * 2.5;
      const tz = Math.sin(t * 2 + l) * 0.5;
      const color =
        l === 0
          ? '#FF9EC2'
          : l <= 2
            ? '#FF4D79'
            : l === 3
              ? '#E63956'
              : '#B81D3A';

      pts.push({
        x: cx + (Math.random() - 0.5) * scale * 2.4,
        y: cy + (Math.random() - 0.5) * scale * 2.0,
        tx,
        ty,
        tz,
        char: GLYPHS[idx % GLYPHS.length],
        color,
        phase: Math.random() * Math.PI * 2,
      });
      idx++;
    }
  }

  // Stem
  for (let i = 0; i < 42; i++) {
    const p = i / 41;
    const sx = cx + Math.sin(p * Math.PI * 1.1) * scale * 0.12;
    const sy = cy + scale * 0.35 + p * scale * 1.05;
    pts.push({
      x: cx + (Math.random() - 0.5) * scale * 1.6,
      y: cy + (Math.random() - 0.5) * scale * 1.6,
      tx: sx,
      ty: sy,
      tz: 0,
      char: i % 3 === 0 ? '|' : GLYPHS[idx % GLYPHS.length],
      color: '#46C97D',
      phase: i * 0.2,
    });
    idx++;
  }

  // Left & Right Leaves
  for (const side of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      const spread = Math.sin(u * Math.PI) * scale * 0.24;
      const lx = cx + side * (u * scale * 0.55 + 4);
      const ly = cy + scale * (0.72 + side * 0.08) - u * scale * 0.22 + (i % 2 === 0 ? spread * 0.35 : -spread * 0.35);
      pts.push({
        x: cx + (Math.random() - 0.5) * scale * 1.8,
        y: cy + (Math.random() - 0.5) * scale * 1.8,
        tx: lx,
        ty: ly,
        tz: side * 0.2,
        char: GLYPHS[idx % GLYPHS.length],
        color: '#2FA866',
        phase: i * 0.25,
      });
      idx++;
    }
  }

  return pts;
}

export function AsciiStageCanvas({ stage, isPlaying, onAdvanceStage }: AsciiStageCanvasProps) {
  const { playSfx } = useAudioPlayer();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [typedCount, setTypedCount] = useState(0);

  // Typewriter effect in Stage 2
  useEffect(() => {
    if (stage !== 2) {
      setTypedCount(0);
      return;
    }
    if (!isPlaying) return;
    if (typedCount >= PYTHON_LOVE_LETTER_TEXT.length) {
      const t = window.setTimeout(() => onAdvanceStage(3), 2400);
      return () => window.clearTimeout(t);
    }
    const timer = window.setTimeout(() => {
      setTypedCount((c) => Math.min(PYTHON_LOVE_LETTER_TEXT.length, c + 2));
    }, 28);
    return () => window.clearTimeout(timer);
  }, [stage, isPlaying, typedCount, onAdvanceStage]);

  // Background petals + Stage 3 Blooming ASCII Rose particle simulation
  useEffect(() => {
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

    const petals: Petal[] = Array.from({ length: 24 }, () => ({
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

    const roseScale = Math.min(width, height) * 0.29;
    let roseParticles = buildRoseTargets(width / 2, height * 0.52, roseScale);
    let elapsed = 0;
    let lastTime = performance.now();

    const handleResize = () => {
      resize();
      const s = Math.min(width, height) * 0.29;
      roseParticles = buildRoseTargets(width / 2, height * 0.52, s);
    };
    window.addEventListener('resize', handleResize);

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (isPlaying) elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Soft drifting background petals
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

      // Stage 3: Luminous Blooming ASCII Rose
      if (stage === 3) {
        ctx.font = `600 ${Math.max(10, Math.min(14, Math.floor(width / 36)))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const sway = Math.sin(elapsed * 1.15) * 6;
        const breathe = 1 + Math.sin(elapsed * 1.8) * 0.025;

        for (const pt of roseParticles) {
          if (isPlaying) {
            pt.x += (pt.tx - pt.x) * Math.min(1, dt * 3.2);
            pt.y += (pt.ty - pt.y) * Math.min(1, dt * 3.2);
          }
          const dx = (pt.x - width / 2) * breathe + width / 2 + sway * (0.4 + pt.tz);
          const dy = (pt.y - height * 0.52) * breathe + height * 0.52 + Math.sin(elapsed * 2 + pt.phase) * 1.2;

          ctx.save();
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = 10;
          ctx.fillText(pt.char, dx, dy);
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [stage, isPlaying]);

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-3 py-4">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Title Header */}
      <div className="relative z-10 mb-3 text-center">
        <p className="font-mono text-xs sm:text-sm text-roseCode">
          coded a love letter in Python for Rima Maharani, S.Kep.
        </p>
      </div>

      {/* Stage 1: Sealed ASCII Envelope */}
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

        {/* Stage 2: Cream Textured Typewriter Note */}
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

            <p className="mt-4 min-h-[120px] font-sans text-sm sm:text-base leading-relaxed text-ink">
              {PYTHON_LOVE_LETTER_TEXT.slice(0, typedCount)}
              {typedCount < PYTHON_LOVE_LETTER_TEXT.length && (
                <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-crimson align-middle" />
              )}
            </p>

            <div className="mt-4 flex items-center justify-between gap-2">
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
                Mekarkan Mawar ASCII
              </button>
            </div>
          </motion.div>
        )}

        {/* Stage 3 Caption Overlay */}
        {stage === 3 && (
          <motion.div
            key="stage-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none relative z-10 mt-auto pb-2 text-center"
          >
            <p className="font-serif text-xl sm:text-2xl font-bold text-roseCode-ivory">
              Blooming ASCII Rose for Rima, S.Kep.
            </p>
            <p className="mt-0.5 font-mono text-xs text-roseCode-muted">
              terbuat dari huruf-huruf &quot;iloveyourima&quot; yang tidak akan layu
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
