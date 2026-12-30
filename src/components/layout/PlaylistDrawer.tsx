import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer, useAudioTime } from '../../context/AudioContext';

interface PlaylistDrawerProps {
  open: boolean;
  onClose: () => void;
}

function formatSec(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function EqualizerBars() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="w-[3px] rounded-full bg-[#1DB954] animate-pulse" style={{ height: '65%', animationDuration: '0.6s' }} />
      <span className="w-[3px] rounded-full bg-[#1DB954] animate-pulse" style={{ height: '100%', animationDuration: '0.45s' }} />
      <span className="w-[3px] rounded-full bg-[#1DB954] animate-pulse" style={{ height: '48%', animationDuration: '0.7s' }} />
    </span>
  );
}

export function PlaylistDrawer({ open, onClose }: PlaylistDrawerProps) {
  const {
    playlist,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    isMuted,
    isFallbackSynth,
    isShuffle,
    repeatMode,
    duration,
    seekTo,
    togglePlay,
    toggleShuffle,
    cycleRepeat,
    nextTrack,
    prevTrack,
    selectTrack,
    toggleMute,
  } = useAudioPlayer();
  const { progress, currentTime } = useAudioTime();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Playlist musik Denny dan Rima ala Spotify"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#121212] text-white shadow-2xl pb-safe"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1DB954]">
                  Playing from Playlist
                </p>
                <h2 className="truncate font-sans text-base font-bold text-white">
                  Denny &amp; Rima • 06 Januari
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup playlist"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Spotify-style Now Playing Hero */}
              <div className="flex items-center gap-4">
                <div
                  className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-xl shadow-lg overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${currentTrack.cassetteColor}, #191414)`,
                  }}
                >
                  <Heart className="h-8 w-8 fill-white/90 text-white/90" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xl font-bold text-white leading-tight">
                    {currentTrack.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/65">
                    {currentTrack.artist}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-white/55 leading-snug">
                    {currentTrack.note}
                  </p>
                </div>
              </div>

              {/* Scrubbable Progress Bar with Timestamps */}
              <div>
                <button
                  type="button"
                  aria-label="Geser posisi lagu"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    seekTo(ratio * (duration || 46));
                  }}
                  className="group relative flex h-5 w-full items-center cursor-pointer"
                >
                  <span className="h-1 w-full rounded-full bg-white/20 overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-[#1DB954] transition-all duration-150"
                      style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                    />
                  </span>
                </button>
                <div className="flex items-center justify-between font-mono text-[11px] text-white/55 tabular-nums">
                  <span>{formatSec(currentTime)}</span>
                  <span>{formatSec(duration)}</span>
                </div>
              </div>

              {isFallbackSynth && isPlaying && (
                <p className="rounded-lg bg-white/5 px-3 py-2 text-[11px] text-[#1DB954]">
                  Mode preview aktif. Pastikan file MP3 ada di /public{currentTrack.src}.
                </p>
              )}

              {/* Spotify Transport Controls */}
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  aria-pressed={isShuffle}
                  aria-label="Acak urutan lagu"
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                    isShuffle ? 'text-[#1DB954]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Shuffle className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Lagu sebelumnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <SkipBack className="h-5 w-5 fill-current" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-lg transition-transform hover:scale-105 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-6 w-6 fill-current translate-x-[1px]" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Lagu berikutnya"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <SkipForward className="h-5 w-5 fill-current" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label={`Mode ulang: ${repeatMode}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                    repeatMode !== 'off' ? 'text-[#1DB954]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Repeat className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Track Queue List */}
              <div className="border-t border-white/10 pt-3">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-white/70">
                    Daftar Lagu ({playlist.length})
                  </span>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-white/65 hover:bg-white/10 hover:text-white"
                  >
                    {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{isMuted ? 'Muted' : 'Audio'}</span>
                  </button>
                </div>

                <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                  {playlist.map((track, idx) => {
                    const active = idx === currentTrackIndex;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => selectTrack(idx)}
                        className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                          active ? 'bg-white/12' : 'hover:bg-white/8'
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-mono">
                          {active && isPlaying ? (
                            <EqualizerBars />
                          ) : (
                            <span className={active ? 'text-[#1DB954] font-bold' : 'text-white/55'}>
                              {idx + 1}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-semibold ${
                              active ? 'text-[#1DB954]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-white/55">{track.artist}</p>
                        </div>
                        {active && (
                          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-[#1DB954]">
                            {isPlaying ? 'Playing' : 'Paused'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
