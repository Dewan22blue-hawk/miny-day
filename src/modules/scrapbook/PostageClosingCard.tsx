import { Landmark, ListMusic, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { CELEBRATION_META, MEMORIES, SCRAPBOOK_LETTERS } from '../../data/memories';
import { useAudioPlayer } from '../../context/AudioContext';
import { MemoryImage } from '../../components/common/MemoryImage';
import { RibbonBowArt, TeddyStickerArt } from './ScrapbookArt';

interface PostageClosingCardProps {
  onEnterMuseum: () => void;
  onOpenPlaylist: () => void;
  onOpenPhoto: (memoryId: string) => void;
}

export function PostageClosingCard({
  onEnterMuseum,
  onOpenPlaylist,
  onOpenPhoto,
}: PostageClosingCardProps) {
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack } = useAudioPlayer();
  const closing = SCRAPBOOK_LETTERS.closing;
  const closingPhoto = MEMORIES[MEMORIES.length - 1];

  return (
    <section
      aria-label="Kartu penutup perangko, kaset musik, dan pintu masuk Museum Galeri Denara"
      className="mx-auto w-full max-w-5xl space-y-8 px-4 pt-8 pb-dock-safe sm:px-6 sm:pt-12"
    >
      {/* Scalloped Postage Stamp Card */}
      <div className="stamp-edge rounded-xl shadow-paper">
        <div className="paper-grain relative rounded-md border border-paper-border/80 p-6 sm:p-9 text-ink">
          <RibbonBowArt className="pointer-events-none absolute -top-5 right-6 h-11 w-14 rotate-6" />

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Closing Note + Retro Cassette Tape */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center gap-3">
                <TeddyStickerArt className="h-16 w-16 shrink-0" />
                <div>
                  <p className="font-hand text-xl font-bold text-crimson">{closing.tag}</p>
                  <h2 className="font-serif text-[clamp(1.55rem,3.5vw,2.2rem)] font-bold leading-tight text-ink">
                    {closing.heading}
                  </h2>
                </div>
              </div>

              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-ink">
                {closing.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <p className="font-hand text-2xl text-crimson">{closing.signature}</p>

              {/* Interactive Retro Cassette Tape */}
              <div className="pt-2">
                <p className="mb-2 font-hand text-xl text-gold-deep">
                  click me! Putar playlist favorit kamu:
                </p>
                <div
                  className="rounded-2xl border-2 border-ink p-4 text-paper shadow-polaroid"
                  style={{ backgroundColor: currentTrack.cassetteColor }}
                >
                  {/* Cassette Paper Label */}
                  <div className="rounded-lg border border-ink/20 bg-paper px-3.5 py-2.5 text-ink">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-crimson">
                        SIDE A / DENNY &amp; RIMA
                      </span>
                      <span className="font-mono text-[10px] text-ink-muted">C-60</span>
                    </div>
                    <p className="mt-1 truncate font-hand text-2xl font-bold text-ink">
                      {currentTrack.title}
                    </p>
                    <p className="truncate text-xs text-ink-muted">{currentTrack.artist}</p>
                  </div>

                  {/* Cassette Window with Spinning Dual Reels */}
                  <div className="mt-3 flex items-center justify-center gap-8 rounded-xl bg-ink/85 py-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-paper/70 bg-paper/15 ${
                        isPlaying ? 'animate-spin' : ''
                      }`}
                      style={{ animationDuration: '2.6s' }}
                    >
                      <span className="h-3.5 w-3.5 rounded-full bg-paper" />
                    </div>
                    <div className="h-4 w-16 rounded bg-black/60 border border-white/15" />
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-paper/70 bg-paper/15 ${
                        isPlaying ? 'animate-spin' : ''
                      }`}
                      style={{ animationDuration: '2.6s' }}
                    >
                      <span className="h-3.5 w-3.5 rounded-full bg-paper" />
                    </div>
                  </div>

                  {/* Tactile Cassette Deck Controls */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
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
                className="w-full max-w-[270px] -rotate-2 rounded-md border border-paper-border bg-white p-3 pb-7 text-left shadow-polaroid transition-transform hover:rotate-0 hover:shadow-polaroid-lift"
              >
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
      <div className="rounded-3xl border border-gold-light/45 bg-crimson-deep p-6 sm:p-8 text-paper shadow-paper">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="font-hand text-2xl text-gold-light">Interactive 3D Experience</p>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-paper">
              {CELEBRATION_META.museumName}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-paper/90">
              Jalan-jalan bareng karakter 3D kamu dan aku di aula galeri kenangan. Ada sayap 22nd
              Birthday, Wisuda S.Kep. &amp; Profesi Ners, Anniversary 06 Januari, plus kue 22 dan
              toga wisuda di tengah ruangan.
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
