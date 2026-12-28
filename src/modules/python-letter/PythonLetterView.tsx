import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { AsciiStageCanvas } from './AsciiStageCanvas';
import { PythonCodePanel } from './PythonCodePanel';
import { useAudioPlayer } from '../../context/AudioContext';

const STAGES: { id: 1 | 2 | 3 | 4; label: string }[] = [
  { id: 1, label: '1. Segel' },
  { id: 2, label: '2. Surat' },
  { id: 3, label: '3. Mawar 3D' },
  { id: 4, label: '4. Kue 22' },
];

interface PythonLetterViewProps {
  initialStage?: 1 | 2 | 3 | 4;
}

export default function PythonLetterView({ initialStage = 1 }: PythonLetterViewProps) {
  const { playSfx } = useAudioPlayer();
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(initialStage);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    setStage(initialStage);
    setIsPlaying(true);
  }, [initialStage]);

  const handleReplay = () => {
    playSfx('click');
    setStage(1);
    setIsPlaying(true);
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-obsidian text-roseCode-ivory pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))]">
      {/* Top Stage Controls Bar */}
      <header className="relative z-20 flex items-center justify-between gap-2 border-b border-obsidian-border bg-obsidian/95 px-2.5 pt-safe pb-2 sm:px-5 pr-36 sm:pr-64">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {STAGES.map((s) => {
            const active = stage === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playSfx('click');
                  setStage(s.id);
                  setIsPlaying(true);
                }}
                className={`min-h-[42px] shrink-0 rounded-xl px-2.5 sm:px-3 py-1.5 font-mono text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-roseCode text-obsidian font-bold'
                    : 'bg-obsidian-panel text-roseCode-ivory/85 hover:bg-white/10'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            aria-label={isPlaying ? 'Jeda animasi' : 'Lanjutkan animasi'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-panel text-roseCode-ivory hover:bg-white/10"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Ulangi dari awal"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-panel text-roseCode-ivory hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Stage: Envelope -> Love Note -> Zoomable 3D ASCII Rose -> Rub-to-Blow ASCII Cake 22 */}
      <AsciiStageCanvas
        stage={stage}
        isPlaying={isPlaying}
        onAdvanceStage={setStage}
      />

      {/* Bottom Remotion-Style Live Synced Lyric Code Editor */}
      <PythonCodePanel stage={stage} />
    </div>
  );
}
