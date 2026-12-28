import { useCallback, useState } from 'react';
import { Cake, Code2, Maximize2, Orbit, Pause, Play, RefreshCw, RotateCcw } from 'lucide-react';
import { BOUQUET_THEMES, type BouquetThemeId } from './glyphAtlas';
import { BouquetScene } from './BouquetScene';
import { BouquetCodeDrawer } from './BouquetCodeDrawer';
import { useAudioPlayer } from '../../context/AudioContext';

const OPENING_TEXT = "Real flowers die. These don't.";
const CLOSING_TEXT = 'Yours, forever.';

interface BouquetViewProps {
  onGoToCake?: () => void;
}

export default function BouquetView({ onGoToCake }: BouquetViewProps) {
  const { playSfx } = useAudioPlayer();
  const [themeId, setThemeId] = useState<BouquetThemeId>('pink');
  const [playing, setPlaying] = useState(true);
  const [spin360, setSpin360] = useState(false);
  const [splitCode, setSplitCode] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [timelineSec, setTimelineSec] = useState(0);

  const handleTimeUpdate = useCallback((sec: number) => {
    setTimelineSec(sec);
  }, []);

  const palette = BOUQUET_THEMES[themeId];

  // Opening text timing: types in 2.0s..3.5s, holds, fades out 4.4s..5.0s (exact video choreography)
  const showOpening = timelineSec >= 1.95 && timelineSec <= 5.05;
  const openingChars = showOpening
    ? Math.min(OPENING_TEXT.length, Math.max(0, Math.floor((timelineSec - 1.95) * 20)))
    : 0;
  const openingOpacity =
    timelineSec > 4.4 ? Math.max(0, 1 - (timelineSec - 4.4) / 0.65) : 1;

  // Closing text timing: types in 10.8s..12.6s beneath the bouquet ribbon + glowing heart
  const showClosing = timelineSec >= 10.8;
  const closingChars = showClosing
    ? Math.min(CLOSING_TEXT.length, Math.max(0, Math.floor((timelineSec - 10.8) * 11)))
    : 0;
  const closingDone = closingChars >= CLOSING_TEXT.length;

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#050507] text-roseCode-ivory pb-[calc(4.65rem+env(safe-area-inset-bottom,0px))] lg:flex-row">
      {/* 68% Top (Mobile Portrait) / 66% Left (Desktop) Pure Obsidian 3D Bouquet Stage */}
      <div className="relative flex-1 min-h-0 w-full select-none overflow-hidden">
        <BouquetScene
          themeId={themeId}
          playing={playing}
          spin360={spin360}
          replayKey={replayKey}
          resetKey={resetKey}
          onTimeUpdate={handleTimeUpdate}
        />

        {/* Top Compact Controls Bar (Clean, unobtrusive, >= 44px tap targets) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-1.5 px-3 pt-safe pr-36 sm:px-5 sm:pr-44">
          {/* Theme Switcher Pill (Pink | Red | White) */}
          <div
            role="group"
            aria-label="Pilih tema warna buket ASCII 3D"
            className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-obsidian-panel/85 p-1"
          >
            {(Object.keys(BOUQUET_THEMES) as BouquetThemeId[]).map((id) => {
              const t = BOUQUET_THEMES[id];
              const active = themeId === id;
              const shortName = id === 'pink' ? 'Pink' : id === 'crimson' ? 'Red' : 'White';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setThemeId(id);
                  }}
                  aria-pressed={active}
                  className={`flex min-h-[44px] min-w-[52px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-roseCode-ivory text-obsidian'
                      : 'text-roseCode-ivory/80 hover:bg-white/10'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/30"
                    style={{ backgroundColor: t.swatch }}
                    aria-hidden="true"
                  />
                  <span>{shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Video-Authentic Opening Typewriter Caption (Top Center, 2.0s..5.0s) */}
        {showOpening && (
          <div
            style={{ opacity: openingOpacity }}
            className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[12%] z-10 px-4 text-center transition-opacity duration-200"
          >
            <p
              className="font-mono text-xs sm:text-base tracking-wide"
              style={{ color: palette.text }}
            >
              {OPENING_TEXT.slice(0, openingChars)}
              {openingChars < OPENING_TEXT.length && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-current align-middle" />
              )}
            </p>
          </div>
        )}

        {/* Video-Authentic Closing Typewriter Caption (Beneath Bouquet Ribbon, 10.8s+) */}
        {showClosing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-12 sm:bottom-14 z-10 px-4 text-center">
            <p
              className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-base tracking-wide"
              style={{ color: palette.text }}
            >
              <span>{CLOSING_TEXT.slice(0, closingChars)}</span>
              {!closingDone && (
                <span className="inline-block h-3.5 w-1.5 animate-pulse bg-current align-middle" />
              )}
              {closingDone && (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0"
                  style={{
                    fill: palette.heart,
                    filter: `drop-shadow(0 0 6px ${palette.heart})`,
                  }}
                  aria-label="love"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              )}
            </p>
          </div>
        )}

        {/* Bottom Bar of the 3D Stage: @denny.for.rima Handle + Action Controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-20 flex items-center justify-between gap-2 px-3 sm:px-5">
          <span className="font-mono text-[11px] text-roseCode-ivory/70">
            @denny.for.rima
          </span>

          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                playSfx('chime');
                setPlaying(true);
                setReplayKey((k) => k + 1);
              }}
              aria-label="Ulangi animasi mekar 15 detik dari awal"
              className="flex h-11 items-center gap-1.5 rounded-full border border-white/15 bg-obsidian-panel/85 px-3 text-[11px] font-mono text-roseCode-ivory hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5 text-roseCode" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? 'Jeda animasi buket' : 'Lanjutkan animasi buket'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setSpin360((v) => !v)}
              aria-pressed={spin360}
              aria-label={spin360 ? 'Matikan putar 360 derajat' : 'Putar buket 360 derajat'}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                spin360
                  ? 'border-roseCode bg-roseCode text-obsidian'
                  : 'border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setResetKey((k) => k + 1)}
              aria-label="Reset posisi kamera"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>

            {onGoToCake && (
              <button
                type="button"
                onClick={() => {
                  playSfx('chime');
                  onGoToCake();
                }}
                aria-label="Lanjut ke kue ulang tahun 22"
                className="flex h-11 items-center gap-1.5 rounded-full bg-gold-light px-3.5 text-[11px] font-bold text-ink shadow-md transition-transform active:scale-95 hover:opacity-95"
              >
                <Cake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Tiup Kue 22</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSplitCode((v) => !v)}
              aria-pressed={splitCode}
              aria-label={splitCode ? 'Perbesar panggung 3D penuh' : 'Tampilkan split kode 68/32'}
              className="flex h-11 items-center gap-1 rounded-full border border-white/15 bg-obsidian-panel/85 px-3 text-[11px] font-mono text-roseCode-ivory hover:bg-white/10"
            >
              {splitCode ? (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                  <span className="hidden sm:inline">Full 3D</span>
                </>
              ) : (
                <>
                  <Code2 className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                  <span className="hidden sm:inline">68/32</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 32% Bottom (Mobile Portrait) / 34% Right (Desktop) Live Auto-Scrolling Code Split */}
      <BouquetCodeDrawer
        visible={splitCode}
        themeId={themeId}
        timelineSec={timelineSec}
      />
    </div>
  );
}
