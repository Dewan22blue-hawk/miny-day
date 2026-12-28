import { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { AsciiStageCanvas } from './AsciiStageCanvas';
import { PythonCodePanel } from './PythonCodePanel';
import { useAudioPlayer } from '../../context/AudioContext';

export default function PythonLetterView() {
  const { playSfx } = useAudioPlayer();
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mobileCodeOpen, setMobileCodeOpen] = useState(false);

  const handleReplay = () => {
    playSfx('click');
    setStage(1);
    setIsPlaying(true);
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-obsidian text-roseCode-ivory pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))]">
      {/* Top Controls Bar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-border bg-obsidian/90 px-3 pt-safe pb-2.5 sm:px-5 pr-36 sm:pr-64">
        <div className="flex items-center gap-1.5">
          {([1, 2, 3] as const).map((s) => {
            const label = s === 1 ? '1. Segel' : s === 2 ? '2. Surat' : '3. Mawar';
            const active = stage === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  playSfx('click');
                  setStage(s);
                  setIsPlaying(true);
                }}
                className={`min-h-[44px] rounded-xl px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  active
                    ? 'bg-roseCode text-obsidian font-bold'
                    : 'bg-obsidian-panel text-roseCode-ivory/85 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            aria-label={isPlaying ? 'Jeda animasi' : 'Lanjutkan animasi'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-panel text-roseCode-ivory hover:bg-white/10"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Ulangi dari awal"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-panel text-roseCode-ivory hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Top 65%: Interactive ASCII / Particle Stage */}
      <AsciiStageCanvas
        stage={stage}
        isPlaying={isPlaying}
        onAdvanceStage={(next) => setStage(next)}
      />

      {/* Bottom 35% (Desktop) / Collapsible Drawer (iPhone): Synchronized Python Code */}
      <PythonCodePanel
        stage={stage}
        mobileExpanded={mobileCodeOpen}
        onToggleMobile={() => setMobileCodeOpen((v) => !v)}
      />
    </div>
  );
}
