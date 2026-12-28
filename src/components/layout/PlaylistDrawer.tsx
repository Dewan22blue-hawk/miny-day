import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { useAudioPlayer } from '../../context/AudioContext';

interface PlaylistDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function PlaylistDrawer({ open, onClose }: PlaylistDrawerProps) {
  const {
    playlist,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    isMuted,
    isFallbackSynth,
    progress,
    togglePlay,
    nextTrack,
    prevTrack,
    selectTrack,
    toggleMute,
  } = useAudioPlayer();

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
          aria-label="Playlist kaset Denny dan Rima"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-paper-border bg-paper text-ink shadow-2xl pb-safe"
          >
            <div className="flex items-center justify-between border-b border-paper-border px-5 py-4">
              <div>
                <p className="font-hand text-lg text-crimson leading-none">Mixtape buat Rima</p>
                <h2 className="font-serif text-2xl font-bold text-ink">Retro Cassette Playlist</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup playlist"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-paper-border bg-paper-aged text-ink hover:bg-paper-border/60"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Active Track Card */}
              <div
                className="rounded-2xl p-4 text-paper shadow-paper"
                style={{ backgroundColor: currentTrack.cassetteColor }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-paper/80">Sedang dipilih</p>
                    <p className="truncate font-serif text-xl font-bold">{currentTrack.title}</p>
                    <p className="truncate text-xs text-paper/85">{currentTrack.artist}</p>
                  </div>
                  <Disc3
                    className={`h-9 w-9 shrink-0 text-gold-light ${isPlaying ? 'animate-spin' : ''}`}
                    style={{ animationDuration: '3.5s' }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-xs text-paper/90 leading-relaxed">{currentTrack.note}</p>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/25">
                  <div
                    className="h-full rounded-full bg-gold-light transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
                  />
                </div>

                {isFallbackSynth && isPlaying && (
                  <p className="mt-2 text-[11px] text-gold-light">
                    Mode melodi preview aktif. Taruh file MP3 di /public{currentTrack.src} agar lagu asli berputar.
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-black/20 text-paper hover:bg-black/30"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Lagu sebelumnya"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-black/20 text-paper hover:bg-black/30"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-light text-ink shadow-md active:opacity-85"
                    >
                      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
                    </button>
                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Lagu berikutnya"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-black/20 text-paper hover:bg-black/30"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="text-xs font-mono text-paper/80">
                    {currentTrackIndex + 1}/{playlist.length}
                  </span>
                </div>
              </div>

              {/* Track List */}
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {playlist.map((track, idx) => {
                  const active = idx === currentTrackIndex;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => selectTrack(idx)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-crimson bg-crimson/10 text-ink'
                          : 'border-paper-border bg-paper-aged/60 text-ink hover:bg-paper-aged'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{track.title}</p>
                        <p className="truncate text-xs text-ink-muted">{track.artist}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          active ? 'bg-crimson text-paper' : 'bg-paper text-ink-muted'
                        }`}
                      >
                        {active && isPlaying ? 'Diputar' : `Side ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
