import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AUDIO_PLAYLIST } from '../data/memories';
import type { AudioTrack } from '../types/celebration';

export type SfxKind = 'envelope' | 'click' | 'cassette' | 'shutter' | 'chime';

interface AudioContextValue {
  playlist: AudioTrack[];
  currentTrackIndex: number;
  currentTrack: AudioTrack;
  isPlaying: boolean;
  isMuted: boolean;
  isFallbackSynth: boolean;
  progress: number;
  togglePlay: () => void;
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
  const [progress, setProgress] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const chordStepRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const trackIndexRef = useRef(0);

  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;
  trackIndexRef.current = currentTrackIndex;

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
      setIsFallbackSynth(true);
      chordStepRef.current = 0;

      const trigger = () => {
        if (!isPlayingRef.current) return;
        const chords = track.fallbackChords;
        const chord = chords[chordStepRef.current % chords.length];
        playSynthChord(chord);
        chordStepRef.current += 1;
        setProgress(((chordStepRef.current % 16) / 16) * 100);
      };

      trigger();
      synthTimerRef.current = window.setInterval(trigger, 2300);
    },
    [playSynthChord, stopSynthLoop],
  );

  const playSfx = useCallback(
    (kind: SfxKind) => {
      if (isMutedRef.current) return;
      const ctx = ensureWebAudio();
      if (!ctx) return;

      const now = ctx.currentTime;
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
      setProgress(0);
      stopSynthLoop();

      if (!audioElRef.current) {
        audioElRef.current = new Audio();
        audioElRef.current.preload = 'metadata';
      }

      const audio = audioElRef.current;
      audio.muted = isMutedRef.current;
      audio.volume = 0.65;
      audio.src = track.src;

      audio.onended = () => {
        const nextIdx = (trackIndexRef.current + 1) % AUDIO_PLAYLIST.length;
        loadAndPlayTrack(nextIdx);
      };

      audio.ontimeupdate = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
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
        playPromise.catch(() => {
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
      setIsPlaying(false);
      isPlayingRef.current = false;
      audioElRef.current?.pause();
      stopSynthLoop();
    } else {
      loadAndPlayTrack(trackIndexRef.current);
    }
  }, [ensureWebAudio, loadAndPlayTrack, playSfx, stopSynthLoop]);

  const nextTrack = useCallback(() => {
    ensureWebAudio();
    playSfx('cassette');
    const nextIdx = (trackIndexRef.current + 1) % AUDIO_PLAYLIST.length;
    if (isPlayingRef.current) {
      loadAndPlayTrack(nextIdx);
    } else {
      setCurrentTrackIndex(nextIdx);
      setProgress(0);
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
      setProgress(0);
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

  return (
    <AudioPlayerContext.Provider
      value={{
        playlist: AUDIO_PLAYLIST,
        currentTrackIndex,
        currentTrack,
        isPlaying,
        isMuted,
        isFallbackSynth,
        progress,
        togglePlay,
        startPlayback,
        nextTrack,
        prevTrack,
        selectTrack,
        toggleMute,
        playSfx,
      }}
    >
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
