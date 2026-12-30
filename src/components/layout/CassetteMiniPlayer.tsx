import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ListMusic, Pause, Play, SkipForward } from 'lucide-react';
import { useAudioPlayer, useAudioTime } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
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
  const { progress } = useAudioTime();
  const { prefersReducedMotion } = useDeviceProfile();

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isWoken, setIsWoken] = useState(true);
  const wakeTimerRef = useRef<number | null>(null);

  const scheduleFade = (delayMs = 2600) => {
    if (wakeTimerRef.current !== null) {
      window.clearTimeout(wakeTimerRef.current);
    }
    wakeTimerRef.current = window.setTimeout(() => {
      setIsWoken(false);
      wakeTimerRef.current = null;
    }, delayMs);
  };

  const wakeBriefly = (delayMs = 2800) => {
    setIsWoken(true);
    scheduleFade(delayMs);
  };

  // Muncul sebentar saat halaman pertama kali dibuka atau lagu berganti, lalu memudar halus
  useEffect(() => {
    wakeBriefly(2400);
    return () => {
      if (wakeTimerRef.current !== null) {
        window.clearTimeout(wakeTimerRef.current);
      }
    };
  }, [currentTrack.id]);

  const isActive = isHovered || isFocused || isWoken;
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
      <motion.div
        initial={false}
        animate={
          prefersReducedMotion
            ? { opacity: isActive ? 1 : 0.45, y: 0, scale: 1 }
            : isActive
              ? { opacity: 1, y: 2, scale: 1.02 }
              : { opacity: 0.34, y: -3, scale: 0.95 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.15 }
            : { type: 'spring', stiffness: 360, damping: 28, mass: 0.8 }
        }
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onPointerDown={() => wakeBriefly(3200)}
        onFocus={() => setIsFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocused(false);
          }
        }}
        className={`pointer-events-auto relative overflow-hidden flex items-center gap-1 rounded-full border p-1 backdrop-blur-md transition-shadow duration-300 ${
          isActive ? 'shadow-dock' : 'shadow-sm'
        } ${surfaceClass}`}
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
          onClick={() => {
            wakeBriefly(2800);
            togglePlay();
          }}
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
            onClick={() => {
              wakeBriefly(2800);
              onOpenPlaylist();
            }}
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
          onClick={() => {
            wakeBriefly(2800);
            nextTrack();
          }}
          aria-label="Lagu berikutnya"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:opacity-75"
        >
          <SkipForward className="h-4 w-4 fill-current" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            wakeBriefly(2800);
            onOpenPlaylist();
          }}
          aria-label="Pilih lagu playlist Rima"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 hover:bg-white/10 active:opacity-75"
        >
          <ListMusic className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </div>
  );
}
