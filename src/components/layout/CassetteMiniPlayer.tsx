import { ListMusic, Pause, Play, SkipForward } from 'lucide-react';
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
  const { currentTrack, isPlaying, progress, togglePlay, nextTrack } = useAudioPlayer();

  const isLight = activeModule === 'museum';

  const surfaceClass = isLight
    ? 'border-museum-ink/15 bg-[#121212]/95 text-white'
    : 'border-white/15 bg-[#121212]/95 text-white';

  return (
    <div
      className={`fixed right-3 top-0 z-40 pt-safe pointer-events-none ${
        compact ? 'sm:right-4' : 'sm:right-5'
      }`}
    >
      <div
        className={`pointer-events-auto relative overflow-hidden flex items-center gap-1 rounded-full border p-1 shadow-dock backdrop-blur-md ${surfaceClass}`}
      >
        {/* Subtle bottom Spotify progress line */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-white/10 overflow-hidden"
        >
          <span
            className="block h-full bg-[#1DB954] transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </span>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Jeda lagu ${currentTrack.title}` : `Putar lagu ${currentTrack.title}`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954] text-black transition-transform active:scale-95"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
          )}
        </button>

        {!compact && (
          <button
            type="button"
            onClick={onOpenPlaylist}
            aria-label="Buka playlist musik"
            className="hidden sm:flex max-w-[165px] flex-col items-start px-2 text-left"
          >
            <span className="w-full truncate text-xs font-bold leading-tight text-white">
              {currentTrack.title}
            </span>
            <span className="w-full truncate text-[10px] text-[#1DB954] leading-tight">
              {isPlaying ? 'Now Playing' : currentTrack.artist}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={nextTrack}
          aria-label="Lagu berikutnya"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:opacity-75"
        >
          <SkipForward className="h-4 w-4 fill-current" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenPlaylist}
          aria-label="Pilih lagu playlist Rima"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:opacity-75"
        >
          <ListMusic className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
