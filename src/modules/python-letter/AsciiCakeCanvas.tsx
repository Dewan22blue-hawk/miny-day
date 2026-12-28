import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, RotateCcw, Wind } from 'lucide-react';
import { useAudioPlayer } from '../../context/AudioContext';

interface AsciiCakeCanvasProps {
  isPlaying: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  kind: 'wind' | 'smoke' | 'confetti';
}

const CAKE_BODY_LINES = [
  '         .===================.',
  '        (  ~  ~  ~  ~  ~  ~   )',
  '        |  HAPPY  22nd  BDAY  |',
  '     .===========================.',
  '    (  *   *   *   *   *   *   *  )',
  '    |        RIMA MAHARANI        |',
  '    |    S.Kep.  /  06 Januari    |',
  '  .=================================.',
  ' (   ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~   )',
  '  `=================================`',
];

const CONFETTI_CHARS = ['*', '+', '♥', '2', 'o', '✦', 'i', 'l', 'u'];
const CONFETTI_COLORS = ['#FF7AA8', '#E8C574', '#FAF6F0', '#E63956', '#74E3A3'];

export function AsciiCakeCanvas({ isPlaying }: AsciiCakeCanvasProps) {
  const { playSfx } = useAudioPlayer();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [blowProgress, setBlowProgress] = useState(0); // 0..100
  const [extinguished, setExtinguished] = useState(false);

  const progressRef = useRef(0);
  const extinguishedRef = useRef(false);
  const flameTiltRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const spawnConfettiBurst = useCallback((width: number, height: number) => {
    const cx = width / 2;
    const cy = height * 0.34;
    for (let i = 0; i < 64; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        char: CONFETTI_CHARS[i % CONFETTI_CHARS.length],
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 0,
        maxLife: 2.2 + Math.random() * 1.4,
        size: 13 + Math.random() * 6,
        kind: 'confetti',
      });
    }
    // Silver smoke wisps rising from both candles
    for (const offset of [-38, 38]) {
      for (let k = 0; k < 14; k++) {
        particlesRef.current.push({
          x: cx + offset + (Math.random() - 0.5) * 10,
          y: cy - k * 3,
          vx: (Math.random() - 0.5) * 18,
          vy: -32 - Math.random() * 30,
          char: k % 2 === 0 ? '~' : 's',
          color: '#CFCBD6',
          life: 0,
          maxLife: 1.8 + Math.random() * 1.1,
          size: 13 + Math.random() * 4,
          kind: 'smoke',
        });
      }
    }
  }, []);

  const triggerExtinguish = useCallback(() => {
    if (extinguishedRef.current) return;
    extinguishedRef.current = true;
    progressRef.current = 100;
    setBlowProgress(100);
    setExtinguished(true);
    playSfx('chime');
    const c = canvasRef.current;
    if (c) {
      spawnConfettiBurst(c.clientWidth || 360, c.clientHeight || 360);
    }
  }, [playSfx, spawnConfettiBurst]);

  const applyBlowDelta = useCallback(
    (amount: number, clientX?: number, clientY?: number, vxHint = 0) => {
      if (extinguishedRef.current) return;
      playSfx('blow');
      flameTiltRef.current = Math.max(-1.2, Math.min(1.2, vxHint * 0.08));

      const next = Math.min(100, progressRef.current + amount);
      progressRef.current = next;
      setBlowProgress(Math.round(next));

      const c = canvasRef.current;
      if (c && clientX !== undefined && clientY !== undefined) {
        const rect = c.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        for (let i = 0; i < 3; i++) {
          particlesRef.current.push({
            x: px + (Math.random() - 0.5) * 16,
            y: py + (Math.random() - 0.5) * 16,
            vx: vxHint * 3 + (Math.random() - 0.5) * 40,
            vy: (Math.random() - 0.5) * 28,
            char: i === 0 ? '~' : '-',
            color: '#FFE3B0',
            life: 0,
            maxLife: 0.45 + Math.random() * 0.25,
            size: 13,
            kind: 'wind',
          });
        }
      }

      if (next >= 100) {
        triggerExtinguish();
      }
    },
    [playSfx, triggerExtinguish],
  );

  const handleRelight = () => {
    playSfx('click');
    extinguishedRef.current = false;
    progressRef.current = 0;
    flameTiltRef.current = 0;
    setBlowProgress(0);
    setExtinguished(false);
    particlesRef.current = [];
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.clientWidth || 360;
    let height = canvas.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 360;
      height = canvas.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let elapsed = 0;
    let lastTs = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (isPlaying) elapsed += dt;

      // Gently relax flame tilt back upright
      flameTiltRef.current *= Math.pow(0.08, dt);

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const fontSize = Math.max(9.5, Math.min(14.5, width / 33));
      const lineH = fontSize * 1.42;
      const cakeStartY = height * 0.44;

      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Candle bases "22"
      const candleOffsetX = fontSize * 3.1;
      const candleTopY = cakeStartY - lineH * 2.15;

      // Soft warm candlelight glow when lit
      if (!extinguishedRef.current) {
        const lifeFrac = Math.max(0.18, 1 - progressRef.current / 100);
        const glowR = fontSize * 7.5 * lifeFrac;
        const grad = ctx.createRadialGradient(cx, candleTopY, 4, cx, candleTopY, glowR);
        grad.addColorStop(0, 'rgba(255, 198, 92, 0.34)');
        grad.addColorStop(0.5, 'rgba(255, 110, 145, 0.14)');
        grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw both flames & candle sticks "[ 2 ]   [ 2 ]"
      for (const side of [-1, 1]) {
        const x = cx + side * candleOffsetX;

        // Flame
        if (!extinguishedRef.current) {
          const strength = Math.max(0.28, 1 - (progressRef.current / 100) * 0.65);
          const flicker = Math.sin(elapsed * 16 + side) * 2.2;
          const tiltShift = flameTiltRef.current * 18;

          ctx.save();
          ctx.translate(x + tiltShift * 0.5, candleTopY - lineH * 0.35);
          ctx.scale(strength, strength);
          ctx.rotate(flameTiltRef.current * 0.45);
          ctx.shadowColor = '#FFB830';
          ctx.shadowBlur = 16;
          ctx.fillStyle = '#FFE07A';
          ctx.fillText('( )', flicker * 0.4, 0);
          ctx.fillStyle = '#FF9038';
          ctx.fillText('^', flicker * 0.3, -fontSize * 0.72);
          ctx.restore();
        } else {
          // Faint glowing ember tip
          ctx.fillStyle = '#8F8A99';
          ctx.fillText('.', x, candleTopY - lineH * 0.15);
        }

        // Wick
        ctx.fillStyle = '#A6A1B0';
        ctx.fillText('|', x, candleTopY + lineH * 0.35);

        // Candle body with number 22
        ctx.fillStyle = '#FF7AA8';
        ctx.fillText('[ 2 ]', x, candleTopY + lineH * 1.15);
      }

      // Draw ASCII Cake Tiers
      CAKE_BODY_LINES.forEach((line, idx) => {
        const y = cakeStartY + idx * lineH;
        if (idx === 0 || idx === 3 || idx === 7 || idx === 9) {
          ctx.fillStyle = '#E8C574';
        } else if (idx === 1 || idx === 8) {
          ctx.fillStyle = '#FAF6F0';
        } else if (idx === 2 || idx === 5) {
          ctx.fillStyle = '#FF8AB8';
        } else {
          ctx.fillStyle = '#E9DCE2';
        }
        ctx.fillText(line, cx, y);
      });

      // Update & draw wind / smoke / confetti particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'confetti') {
          p.vy += 175 * dt;
          p.vx *= 0.99;
        } else if (p.kind === 'smoke') {
          p.x += Math.sin(elapsed * 4 + p.y * 0.08) * 16 * dt;
        }

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.font = `700 ${p.size}px "JetBrains Mono", monospace`;
        ctx.fillText(p.char, p.x, p.y);
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isPlaying]);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        applyBlowDelta(5, e.clientX, e.clientY, 0);
      }}
      onPointerMove={(e) => {
        if (extinguished) return;
        const isMouseHover = e.pointerType === 'mouse' && e.buttons === 1;
        const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
        if (!isMouseHover && !isTouch && !lastPointerRef.current) return;

        if (!lastPointerRef.current) {
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
          return;
        }
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          applyBlowDelta(Math.min(7, dist * 0.14), e.clientX, e.clientY, dx);
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={() => {
        lastPointerRef.current = null;
      }}
      onPointerCancel={() => {
        lastPointerRef.current = null;
      }}
      className="relative flex flex-1 min-h-0 w-full flex-col items-center justify-between overflow-hidden bg-[#050507] px-3 py-3 touch-none select-none"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Top Prompt */}
      <div className="relative z-10 text-center">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-gold-light">
          {extinguished ? (
            <>
              <span>Yeay! Make a wish, Rima Maharani</span>
            </>
          ) : (
            <>
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Usap-usap api lilinnya bolak-balik buat meniup!</span>
            </>
          )}
        </p>
      </div>

      {/* Bottom Wish Card (when blown out) OR Progress Meter + Accessible Blow Button */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-2.5 pb-1">
        {extinguished ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full rounded-2xl border border-gold-light/45 bg-obsidian-panel/90 px-4 py-3 text-center shadow-xl"
          >
            <p className="font-serif text-base sm:text-lg font-bold text-roseCode-ivory">
              Happy 22nd Birthday, S.Kep. &amp; Happy Anniversary!
            </p>
            <p className="mt-0.5 text-[11px] sm:text-xs text-roseCode-muted">
              Semoga semua doa baik kamu di usia 22 &amp; Profesi Ners terkabul semua.
            </p>
            <button
              type="button"
              onClick={handleRelight}
              className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold-light/50 bg-gold-light px-4 py-1.5 text-xs font-bold text-ink active:opacity-85"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nyalakan Lilin Lagi</span>
            </button>
          </motion.div>
        ) : (
          <div className="flex w-full items-center gap-2.5 rounded-2xl border border-white/15 bg-obsidian-panel/85 px-3.5 py-2">
            <Flame className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
            <div className="flex-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-roseCode to-gold-light transition-all duration-150"
                  style={{ width: `${blowProgress}%` }}
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-roseCode-muted">
                Hembusan: {blowProgress}% (tahan &amp; geser di area api)
              </p>
            </div>
            <button
              type="button"
              onClick={() => triggerExtinguish()}
              className="min-h-[40px] shrink-0 rounded-xl bg-roseCode px-3 py-1.5 text-[11px] font-bold text-obsidian active:opacity-85"
            >
              Tiup!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
