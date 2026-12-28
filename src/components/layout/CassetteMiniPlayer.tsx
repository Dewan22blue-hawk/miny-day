import { Disc3, ListMusic, Pause, Play, SkipForward } from 'lucide-react';
import { useAudioPlayer } from '../../context/AudioContext';
import type { ModuleId } from '../../types/celebration';

interface CassetteMiniPlayerProps {
  activeModule: ModuleId;
  onOpenPlaylist: () => void;
  compact?: boolean;
}

export function CassetteMiniPlayer({
  activeModule,
  onOpenPlaylist,
  compact = false,
}: CassetteMiniPlayerProps) {
  const { currentTrack, isPlaying, togglePlay, nextTrack } = useAudioPlayer();

  const isDark = activeModule === 'python' || activeModule === 'bouquet';
  const isLight = activeModule === 'museum';

  const surfaceClass = isLight
    ? 'border-museum-ink/15 bg-museum-wall/95 text-museum-ink'
    : isDark
      ? 'border-white/15 bg-obsidian-panel/95 text-roseCode-ivory'
      : 'border-paper/25 bg-crimson-deep/95 text-paper';

  return (
    <div
      className={`fixed right-3 top-0 z-40 pt-safe pointer-events-none ${
        compact ? 'sm:right-4' : 'sm:right-5'
      }`}
    >
      <div
        className={`pointer-events-auto flex items-center gap-1 rounded-full border p-1 shadow-dock ${surfaceClass}`}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Jeda lagu ${currentTrack.title}` : `Putar lagu ${currentTrack.title}`}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-light text-ink transition-opacity active:opacity-80"
        >
          {isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />}
        </button>

        {!compact && (
          <button
            type="button"
            onClick={onOpenPlaylist}
            aria-label="Buka daftar lagu kaset"
            className="hidden sm:flex max-w-[170px] flex-col items-start px-2 text-left"
          >
            <span className="w-full truncate text-xs font-semibold leading-tight">
              {currentTrack.title}
            </span>
            <span className="w-full truncate text-[11px] opacity-80 leading-tight">
              {currentTrack.artist}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={nextTrack}
          aria-label="Lagu berikutnya"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 active:opacity-75"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenPlaylist}
          aria-label="Pilih lagu playlist Rima"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 active:opacity-75"
        >
          {isPlaying ? (
            <Disc3 className="h-4 w-4 animate-spin" style={{ animationDuration: '4s' }} aria-hidden="true" />
          ) : (
            <ListMusic className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
