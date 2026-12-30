import { useState } from 'react';
import { motion } from 'framer-motion';
import { Landmark, ListMusic, PartyPopper, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { CELEBRATION_META, MEMORIES, SCRAPBOOK_LETTERS } from '../../data/memories';
import { useAudioPlayer, useAudioTime } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { MemoryImage } from '../../components/common/MemoryImage';
import {
  FloralBouquetCorner,
  LaurelWreathCorner,
  PostmarkStamp,
  RibbonBowArt,
  TeddyStickerArt,
  WashiTapeStrip,
} from './ScrapbookArt';
import { CelebrationBurst, HandDrawnTitleAccent } from './CelebrationEffects';

interface PostageClosingCardProps {
  onEnterMuseum: () => void;
  onOpenPlaylist: () => void;
  onOpenPhoto: (memoryId: string) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function CassetteSpool({ spinning }: { spinning: boolean }) {
  return (
    <motion.div
      animate={spinning ? { rotate: 360 } : undefined}
      transition={spinning ? { repeat: Infinity, duration: 2.8, ease: 'linear' } : undefined}
      className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-paper/80 bg-paper/15"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7 text-paper" aria-hidden="true">
        <circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <rect
            key={deg}
            x="14.7"
            y="3"
            width="2.6"
            height="5"
            rx="1"
            fill="currentColor"
            transform={`rotate(${deg} 16 16)`}
          />
        ))}
      </svg>
    </motion.div>
  );
}

export function PostageClosingCard({
  onEnterMuseum,
  onOpenPlaylist,
  onOpenPhoto,
}: PostageClosingCardProps) {
  const {
    currentTrack,
    isPlaying,
    duration,
    seekTo,
    togglePlay,
    nextTrack,
    prevTrack,
    playSfx,
  } = useAudioPlayer();
  const { progress, currentTime } = useAudioTime();
  const { prefersReducedMotion } = useDeviceProfile();
  const [burstKey, setBurstKey] = useState(0);

  const closing = SCRAPBOOK_LETTERS.closing;
  const closingPhoto = MEMORIES[MEMORIES.length - 1];
  const progressRatio = Math.max(
    0,
    Math.min(1, duration > 0 ? currentTime / duration : progress > 1 ? progress / 100 : progress),
  );
  const leftTapeSize = Math.round(52 - progressRatio * 18);
  const rightTapeSize = Math.round(34 + progressRatio * 18);

  return (
    <section
      id="scrapbook-closing"
      aria-label="Kartu penutup perangko, kaset musik, dan pintu masuk Museum Galeri Denara"
      className="mx-auto w-full max-w-5xl space-y-8 px-4 pt-8 pb-dock-safe sm:px-6 sm:pt-12"
    >
      {/* Scalloped Postage Stamp Card */}
      <div className="stamp-edge relative rounded-xl shadow-paper">
        <CelebrationBurst burstKey={burstKey} theme="all" />
        <div className="paper-grain relative rounded-md border border-paper-border/80 p-6 sm:p-9 text-ink">
          <RibbonBowArt className="pointer-events-none absolute -top-5 right-6 h-11 w-14 rotate-6 sticker-diecut" />
          <FloralBouquetCorner className="pointer-events-none absolute -bottom-3 -left-3 h-14 w-14 sticker-diecut" />
          <PostmarkStamp
            topText="06 JAN · RP 22"
            bottomText="DENARA POST"
            tone="crimson"
            className="pointer-events-none absolute right-5 top-8 hidden h-14 w-24 opacity-55 sm:block"
          />

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Closing Note + Realistic Audio-Driven Retro Cassette Tape */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center gap-3">
                <TeddyStickerArt className="h-16 w-16 shrink-0 sticker-diecut" />
                <div>
                  <p className="font-hand text-xl font-bold text-crimson">{closing.tag}</p>
                  <h2 className="font-serif text-[clamp(1.55rem,3.5vw,2.2rem)] font-bold leading-tight text-ink">
                    {closing.heading}
                  </h2>
                  <HandDrawnTitleAccent color="#9E1B24" className="mt-1 w-36 h-2.5" />
                </div>
              </div>

              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-ink">
                {closing.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-hand text-2xl text-crimson">{closing.signature}</p>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('chime');
                    setBurstKey((k) => k + 1);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/60 bg-gold-light/25 px-3.5 py-1.5 text-xs font-bold text-gold-deep hover:bg-gold-light/40"
                >
                  <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Taburkan Konfeti</span>
                </button>
              </div>

              {/* Interactive Audio-Driven Retro Cassette Tape Deck */}
              <div className="pt-2">
                <p className="mb-2 font-hand text-xl text-gold-deep">
                  click me! Putar playlist favorit kamu:
                </p>
                <div
                  className="rounded-2xl border-2 border-ink p-4 text-paper shadow-polaroid"
                  style={{ backgroundColor: currentTrack.cassetteColor }}
                >
                  {/* Cassette Paper Label + Real-State VU Meter */}
                  <div className="rounded-lg border border-ink/20 bg-paper px-3.5 py-2.5 text-ink">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-crimson">
                        SIDE A / DENNY &amp; RIMA
                      </span>
                      <div className="flex items-center gap-2">
                        {/* 3-Bar Warm Gold VU Meter (Only Animates When Audio Is Actually Playing) */}
                        <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                          {[0.45, 0.85, 0.6].map((h, i) => (
                            <motion.span
                              key={i}
                              animate={
                                isPlaying && !prefersReducedMotion
                                  ? { scaleY: [0.35, h, 0.25, 1, 0.4] }
                                  : { scaleY: 0.25 }
                              }
                              transition={
                                isPlaying && !prefersReducedMotion
                                  ? { repeat: Infinity, duration: 0.65 + i * 0.14, ease: 'easeInOut' }
                                  : { duration: 0.2 }
                              }
                              style={{ transformOrigin: 'bottom' }}
                              className="h-3.5 w-1 rounded-full bg-gold-deep"
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] text-ink-muted">C-60</span>
                      </div>
                    </div>
                    <p className="mt-1 truncate font-hand text-2xl font-bold text-ink">
                      {currentTrack.title}
                    </p>
                    <p className="truncate text-xs text-ink-muted">{currentTrack.artist}</p>
                  </div>

                  {/* Cassette Window with Toothed Mechanical Spools & Dynamic Tape Reels */}
                  <div className="mt-3 flex items-center justify-center gap-6 overflow-hidden rounded-xl bg-ink/85 px-4 py-3">
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                      <span
                        aria-hidden="true"
                        style={{ width: leftTapeSize, height: leftTapeSize }}
                        className="absolute rounded-full bg-[#3A231E] opacity-85 transition-all duration-300"
                      />
                      <div className="relative z-10">
                        <CassetteSpool spinning={isPlaying && !prefersReducedMotion} />
                      </div>
                    </div>

                    <div className="flex flex-1 max-w-[110px] flex-col items-center gap-1">
                      <div className="h-3.5 w-full overflow-hidden rounded border border-white/15 bg-black/60">
                        <div
                          className="h-full bg-gold-light/75 transition-all duration-200"
                          style={{ width: `${Math.round(progressRatio * 100)}%` }}
                        />
                      </div>
                      <div className="flex w-full justify-between font-mono text-[9px] text-paper/75 tabular-nums">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>

                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                      <span
                        aria-hidden="true"
                        style={{ width: rightTapeSize, height: rightTapeSize }}
                        className="absolute rounded-full bg-[#3A231E] opacity-85 transition-all duration-300"
                      />
                      <div className="relative z-10">
                        <CassetteSpool spinning={isPlaying && !prefersReducedMotion} />
                      </div>
                    </div>
                  </div>

                  {/* Interactive Scrub Range */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, Math.floor(duration))}
                      value={Math.min(Math.floor(duration), Math.floor(currentTime))}
                      onChange={(e) => seekTo(Number(e.target.value))}
                      aria-label="Geser posisi waktu lagu kaset"
                      className="h-1.5 w-full cursor-pointer accent-gold-light"
                    />
                  </div>

                  {/* Tactile Cassette Deck Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={prevTrack}
                        aria-label="Lagu sebelumnya"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-paper hover:bg-black/40"
                      >
                        <SkipBack className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Jeda kaset' : 'Putar kaset'}
                        className="flex min-h-[44px] items-center gap-2 rounded-xl bg-gold-light px-4 py-2 text-xs font-bold text-ink shadow-sm active:opacity-85"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        <span>{isPlaying ? 'Jeda Musik' : 'Putar Kaset'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={nextTrack}
                        aria-label="Lagu berikutnya"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-paper hover:bg-black/40"
                      >
                        <SkipForward className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenPlaylist}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-black/25 px-3.5 py-2 text-xs font-semibold text-paper hover:bg-black/40"
                    >
                      <ListMusic className="h-4 w-4" aria-hidden="true" />
                      <span>Pilih Playlist</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tilted Closing Polaroid */}
            <div className="flex justify-center lg:col-span-5">
              <button
                type="button"
                onClick={() => onOpenPhoto(closingPhoto.id)}
                aria-label={`Perbesar foto ${closingPhoto.title}`}
                className="relative w-full max-w-[270px] -rotate-2 rounded-md border border-paper-border bg-white p-3 pb-7 text-left shadow-polaroid transition-transform hover:rotate-0 hover:shadow-polaroid-lift"
              >
                <WashiTapeStrip
                  variant="gold"
                  className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rotate-2"
                />
                <div className="aspect-[3/4] w-full overflow-hidden rounded-sm bg-paper-aged">
                  <MemoryImage item={closingPhoto} className="h-full w-full object-cover" />
                </div>
                <p className="mt-2.5 font-hand text-2xl font-bold text-ink">
                  {closingPhoto.title}
                </p>
                <p className="text-xs text-ink-muted">06 Januari / Denny &amp; Rima</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Portal Card to Museum Galeri Denara (Module 4) */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-gold-light/55 bg-crimson-deep p-6 sm:p-8 text-paper shadow-paper">
        <LaurelWreathCorner className="pointer-events-none absolute -left-3 -top-3 h-14 w-14 opacity-80 sticker-diecut" />
        <FloralBouquetCorner
          flipX
          flipY
          className="pointer-events-none absolute -bottom-3 -right-3 h-14 w-14 opacity-80 sticker-diecut"
        />
        <div className="relative z-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="font-hand text-2xl text-gold-light">Interactive 3D Experience</p>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-paper">
              {CELEBRATION_META.museumName}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-paper/90">
              Jalan-jalan bareng karakter 3D kamu dan aku di aula galeri kenangan. Ada sayap 22nd
              Birthday, Wisuda S.Kep. &amp; Profesi Ners, Anniversary 06 Januari, plus kue 22 yang
              bisa ditiup dan dipotong di tengah ruangan.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterMuseum}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl bg-gold-light px-6 py-3.5 text-sm font-bold text-ink shadow-md transition-opacity active:opacity-85"
          >
            <Landmark className="h-5 w-5" aria-hidden="true" />
            <span>Masuk ke Museum Galeri Denara</span>
          </button>
        </div>
      </div>
    </section>
  );
}
