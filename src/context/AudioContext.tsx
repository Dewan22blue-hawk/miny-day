import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AUDIO_PLAYLIST } from '../data/memories';
import type { AudioTrack } from '../types/celebration';

export type SfxKind = 'envelope' | 'click' | 'cassette' | 'shutter' | 'chime' | 'pageflip' | 'blow';
export type RepeatMode = 'all' | 'one' | 'off';

interface AudioTimeSnapshot {
  currentTime: number;
  progress: number;
}

const audioTimeListeners = new Set<() => void>();
let audioTimeSnapshot: AudioTimeSnapshot = { currentTime: 0, progress: 0 };

function emitAudioTime(currentTime: number, progress: number, force = false) {
  if (!force && Math.abs(currentTime - audioTimeSnapshot.currentTime) < 0.08) {
    return;
  }
  audioTimeSnapshot = { currentTime, progress };
  audioTimeListeners.forEach((listener) => listener());
}

function subscribeAudioTime(listener: () => void) {
  audioTimeListeners.add(listener);
  return () => {
    audioTimeListeners.delete(listener);
  };
}

function getAudioTimeSnapshot(): AudioTimeSnapshot {
  return audioTimeSnapshot;
}

export function useAudioTime(): AudioTimeSnapshot {
  return useSyncExternalStore(subscribeAudioTime, getAudioTimeSnapshot, getAudioTimeSnapshot);
}

interface AudioContextValue {
  playlist: AudioTrack[];
  currentTrackIndex: number;
  currentTrack: AudioTrack;
  isPlaying: boolean;
  isMuted: boolean;
  isFallbackSynth: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  duration: number;
  seekTo: (seconds: number) => void;
  togglePlay: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  startPlayback: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (index: number) => void;
  toggleMute: () => void;
  playSfx: (kind: SfxKind) => void;
}

const AudioPlayerContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFallbackSynth, setIsFallbackSynth] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [duration, setDuration] = useState(46);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthTimeRef = useRef(0);
  const synthTickRef = useRef<number | null>(null);
  const rafClockRef = useRef<number | null>(null);
  const chordStepRef = useRef(0);
  const lastBlowSfxRef = useRef(0);
  const durationRef = useRef(46);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const trackIndexRef = useRef(0);
  const isShuffleRef = useRef(false);
  const repeatModeRef = useRef<RepeatMode>('all');
  const userPausedRef = useRef(false);

  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;
  trackIndexRef.current = currentTrackIndex;
  isShuffleRef.current = isShuffle;
  repeatModeRef.current = repeatMode;

  const ensureWebAudio = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!webAudioRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      webAudioRef.current = new Ctx();
    }
    if (webAudioRef.current.state === 'suspended') {
      void webAudioRef.current.resume();
    }
    return webAudioRef.current;
  }, []);

  const stopSynthLoop = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthTickRef.current !== null) {
      window.clearInterval(synthTickRef.current);
      synthTickRef.current = null;
    }
  }, []);

  const playSynthChord = useCallback(
    (freqs: number[]) => {
      if (isMutedRef.current) return;
      const ctx = ensureWebAudio();
      if (!ctx) return;

      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.032, now + idx * 0.14 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 2.1);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 2.2);
      });
    },
    [ensureWebAudio],
  );

  const startSynthLoop = useCallback(
    (trackIdx: number) => {
      stopSynthLoop();
      const track = AUDIO_PLAYLIST[trackIdx] ?? AUDIO_PLAYLIST[0];
      const loopDuration = 46;
      setIsFallbackSynth(true);
      durationRef.current = loopDuration;
      setDuration(loopDuration);
      chordStepRef.current = Math.floor(synthTimeRef.current / 2.3);

      const trigger = () => {
        if (!isPlayingRef.current) return;
        const chords = track.fallbackChords;
        const chord = chords[chordStepRef.current % chords.length];
        playSynthChord(chord);
        chordStepRef.current += 1;
      };

      trigger();
      synthTimerRef.current = window.setInterval(trigger, 2300);

      // Smooth throttled clock for live lyric typing in fallback mode
      synthTickRef.current = window.setInterval(() => {
        if (!isPlayingRef.current) return;
        synthTimeRef.current = (synthTimeRef.current + 0.085) % loopDuration;
        emitAudioTime(synthTimeRef.current, (synthTimeRef.current / loopDuration) * 100, true);
      }, 85);
    },
    [playSynthChord, stopSynthLoop],
  );

  const playSfx = useCallback(
    (kind: SfxKind) => {
      if (isMutedRef.current) return;
      const ctx = ensureWebAudio();
      if (!ctx) return;

      const now = ctx.currentTime;
      if (kind === 'blow') {
        const nowMs = performance.now();
        if (nowMs - lastBlowSfxRef.current < 160) return;
        lastBlowSfxRef.current = nowMs;

        const bufferSize = Math.floor(ctx.sampleRate * 0.22);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          const env = Math.sin((i / bufferSize) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env * 0.28;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(280, now + 0.2);
        filter.Q.value = 0.85;
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.065, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(filter);
        filter.connect(bGain);
        bGain.connect(ctx.destination);
        noise.start(now);
        return;
      }

      if (kind === 'pageflip') {
        const bufferSize = Math.floor(ctx.sampleRate * 0.16);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          const env = Math.sin((i / bufferSize) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env * 0.35;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(620, now + 0.15);
        filter.Q.value = 1.2;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.08, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (kind === 'envelope') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (kind === 'cassette') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (kind === 'shutter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (kind === 'chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.09);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    },
    [ensureWebAudio],
  );

  const loadAndPlayTrack = useCallback(
    (index: number) => {
      const safeIndex = ((index % AUDIO_PLAYLIST.length) + AUDIO_PLAYLIST.length) % AUDIO_PLAYLIST.length;
      const track = AUDIO_PLAYLIST[safeIndex];
      setCurrentTrackIndex(safeIndex);
      emitAudioTime(0, 0, true);
      synthTimeRef.current = 0;
      stopSynthLoop();

      if (!audioElRef.current) {
        audioElRef.current = new Audio();
        audioElRef.current.preload = 'metadata';
      }

      const audio = audioElRef.current;
      audio.muted = isMutedRef.current;
      audio.volume = 0.65;
      audio.src = encodeURI(track.src);

      audio.onloadedmetadata = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          durationRef.current = audio.duration;
          setDuration(audio.duration);
        }
      };

      audio.onended = () => {
        if (repeatModeRef.current === 'one') {
          audio.currentTime = 0;
          void audio.play();
          return;
        }
        if (repeatModeRef.current === 'off' && trackIndexRef.current === AUDIO_PLAYLIST.length - 1 && !isShuffleRef.current) {
          setIsPlaying(false);
          isPlayingRef.current = false;
          return;
        }
        let nextIdx = (trackIndexRef.current + 1) % AUDIO_PLAYLIST.length;
        if (isShuffleRef.current && AUDIO_PLAYLIST.length > 1) {
          do {
            nextIdx = Math.floor(Math.random() * AUDIO_PLAYLIST.length);
          } while (nextIdx === trackIndexRef.current);
        }
        loadAndPlayTrack(nextIdx);
      };

      audio.ontimeupdate = () => {
        const ct = audio.currentTime || 0;
        let dur = durationRef.current;
        if (audio.duration && Number.isFinite(audio.duration) && Math.abs(audio.duration - dur) > 0.25) {
          dur = audio.duration;
          durationRef.current = dur;
          setDuration(dur);
        }
        emitAudioTime(ct, dur > 0 ? (ct / dur) * 100 : 0);
      };

      audio.onerror = () => {
        if (isPlayingRef.current) {
          startSynthLoop(safeIndex);
        }
      };

      setIsPlaying(true);
      isPlayingRef.current = true;
      setIsFallbackSynth(false);

      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch((err) => {
          // If blocked by browser autoplay policy, wait cleanly for first gesture instead of falling back to synth
          if (err && err.name === 'NotAllowedError') {
            setIsPlaying(false);
            isPlayingRef.current = false;
            return;
          }
          if (isPlayingRef.current) {
            startSynthLoop(safeIndex);
          }
        });
      }
    },
    [startSynthLoop, stopSynthLoop],
  );

  const startPlayback = useCallback(() => {
    ensureWebAudio();
    if (!isPlayingRef.current) {
      loadAndPlayTrack(trackIndexRef.current);
    }
  }, [ensureWebAudio, loadAndPlayTrack]);

  const togglePlay = useCallback(() => {
    ensureWebAudio();
    playSfx('cassette');
    if (isPlayingRef.current) {
      userPausedRef.current = true;
      setIsPlaying(false);
      isPlayingRef.current = false;
      audioElRef.current?.pause();
      stopSynthLoop();
    } else {
      userPausedRef.current = false;
      loadAndPlayTrack(trackIndexRef.current);
    }
  }, [ensureWebAudio, loadAndPlayTrack, playSfx, stopSynthLoop]);

  const toggleShuffle = useCallback(() => {
    playSfx('click');
    setIsShuffle((prev) => !prev);
  }, [playSfx]);

  const cycleRepeat = useCallback(() => {
    playSfx('click');
    setRepeatMode((prev) => (prev === 'all' ? 'one' : prev === 'one' ? 'off' : 'all'));
  }, [playSfx]);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(duration || 46, seconds));
      synthTimeRef.current = clamped;
      emitAudioTime(clamped, duration > 0 ? (clamped / duration) * 100 : 0, true);
      if (!isFallbackSynth && audioElRef.current) {
        try {
          audioElRef.current.currentTime = clamped;
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }
    },
    [duration, isFallbackSynth],
  );

  const nextTrack = useCallback(() => {
    ensureWebAudio();
    playSfx('cassette');
    const nextIdx = (trackIndexRef.current + 1) % AUDIO_PLAYLIST.length;
    if (isPlayingRef.current) {
      loadAndPlayTrack(nextIdx);
    } else {
      setCurrentTrackIndex(nextIdx);
      emitAudioTime(0, 0, true);
      synthTimeRef.current = 0;
    }
  }, [ensureWebAudio, loadAndPlayTrack, playSfx]);

  const prevTrack = useCallback(() => {
    ensureWebAudio();
    playSfx('cassette');
    const prevIdx = (trackIndexRef.current - 1 + AUDIO_PLAYLIST.length) % AUDIO_PLAYLIST.length;
    if (isPlayingRef.current) {
      loadAndPlayTrack(prevIdx);
    } else {
      setCurrentTrackIndex(prevIdx);
      emitAudioTime(0, 0, true);
      synthTimeRef.current = 0;
    }
  }, [ensureWebAudio, loadAndPlayTrack, playSfx]);

  const selectTrack = useCallback(
    (index: number) => {
      ensureWebAudio();
      playSfx('cassette');
      loadAndPlayTrack(index);
    },
    [ensureWebAudio, loadAndPlayTrack, playSfx],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (audioElRef.current) {
        audioElRef.current.muted = next;
      }
      return next;
    });
  }, []);

  // Throttled clock (~12fps) pushed via external store so root tree never re-renders during playback
  useEffect(() => {
    if (!isPlaying || isFallbackSynth) {
      if (rafClockRef.current !== null) {
        window.cancelAnimationFrame(rafClockRef.current);
        rafClockRef.current = null;
      }
      return;
    }

    const tick = () => {
      const audio = audioElRef.current;
      if (audio && !audio.paused) {
        const ct = audio.currentTime || 0;
        let dur = durationRef.current;
        if (audio.duration && Number.isFinite(audio.duration) && Math.abs(audio.duration - dur) > 0.25) {
          dur = audio.duration;
          durationRef.current = dur;
          setDuration(dur);
        }
        emitAudioTime(ct, dur > 0 ? (ct / dur) * 100 : 0);
      }
      rafClockRef.current = window.requestAnimationFrame(tick);
    };

    rafClockRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafClockRef.current !== null) {
        window.cancelAnimationFrame(rafClockRef.current);
        rafClockRef.current = null;
      }
    };
  }, [isPlaying, isFallbackSynth]);

  // Clean up audio resources on unmount (playback starts when Rima opens the envelope or clicks Play)
  useEffect(() => {
    return () => {
      stopSynthLoop();
      audioElRef.current?.pause();
      if (webAudioRef.current) {
        void webAudioRef.current.close();
      }
    };
  }, [stopSynthLoop]);

  const currentTrack = AUDIO_PLAYLIST[currentTrackIndex] ?? AUDIO_PLAYLIST[0];

  const contextValue = useMemo<AudioContextValue>(
    () => ({
      playlist: AUDIO_PLAYLIST,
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
      startPlayback,
      nextTrack,
      prevTrack,
      selectTrack,
      toggleMute,
      playSfx,
    }),
    [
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
      startPlayback,
      nextTrack,
      prevTrack,
      selectTrack,
      toggleMute,
      playSfx,
    ],
  );

  return (
    <AudioPlayerContext.Provider value={contextValue}>
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used inside AudioProvider');
  }
  return ctx;
}
