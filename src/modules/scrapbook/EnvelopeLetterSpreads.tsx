import { useState } from 'react';
import { motion } from 'framer-motion';
import { CELEBRATION_META, MEMORIES, SCRAPBOOK_LETTERS } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import { useAudioPlayer } from '../../context/AudioContext';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import {
  NursingGradBadgeArt,
  PostmarkStamp,
  StarSticker,
  WashiTapeStrip,
} from './ScrapbookArt';
import { CelebrationCardFrame, HandDrawnTitleAccent } from './CelebrationEffects';
import { createRevealVariants, POLAROID_SPRING } from './scrapbookMotion';

interface EnvelopeLetterSpreadsProps {
  onOpenPhoto: (memoryId: string) => void;
}

export function EnvelopeLetterSpreads({ onOpenPhoto }: EnvelopeLetterSpreadsProps) {
  const { playSfx } = useAudioPlayer();
  const { prefersReducedMotion } = useDeviceProfile();
  const reveal = createRevealVariants(prefersReducedMotion);

  const gradLetter = SCRAPBOOK_LETTERS.graduation;
  const annivLetter = SCRAPBOOK_LETTERS.anniversary;

  const gradPhoto = MEMORIES.find((m) => m.id === 'mem-05') ?? MEMORIES[4];
  const nersPhoto = MEMORIES.find((m) => m.id === 'mem-07') ?? MEMORIES[6];
  const annivPhotos = MEMORIES.filter((m) => m.chapter === 'anniversary').slice(0, 4);

  const [gradLifted, setGradLifted] = useState(false);
  const [topAnnivIdx, setTopAnnivIdx] = useState(0);

  const advanceAnnivStack = () => {
    playSfx('pageflip');
    setTopAnnivIdx((prev) => (prev + 1) % annivPhotos.length);
  };

  return (
    <section
      id="scrapbook-letters"
      aria-label="Surat wisuda S.Kep., Profesi Ners, dan Anniversary 06 Januari"
      className="mx-auto w-full max-w-5xl space-y-14 px-4 py-8 sm:px-6 sm:py-12"
    >
      {/* SPREAD A: Wisuda S1 Keperawatan (S.Kep.) & Profesi Ners */}
      <motion.div
        variants={reveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.18 }}
        className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
      >
        {/* Left: Graduation Editorial Letter Card with Gold Laurel Frame */}
        <CelebrationCardFrame theme="graduation" className="md:col-span-7">
          <article className="paper-grain relative rounded-2xl border-2 border-gold/45 p-6 sm:p-8 text-ink shadow-paper">
            <PostmarkStamp
              topText="S.KEP -> NS."
              bottomText="DENARA GRAD"
              tone="gold"
              className="pointer-events-none absolute right-4 bottom-4 hidden h-14 w-24 opacity-55 sm:block"
            />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-hand text-xl font-bold text-gold-deep">{gradLetter.tag}</p>
                <h2 className="mt-1 font-serif text-[clamp(1.6rem,3.6vw,2.25rem)] font-bold leading-tight text-ink">
                  {gradLetter.heading}
                </h2>
                <HandDrawnTitleAccent color="#C99A45" className="mt-1 w-36 h-2.5" />
              </div>
              <NursingGradBadgeArt className="h-14 w-16 shrink-0 sticker-diecut" />
            </div>

            <p className="mt-3 inline-block rounded-full bg-crimson/10 px-3 py-1 text-xs font-semibold text-crimson">
              {gradLetter.dateLabel}
            </p>

            <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-ink">
              {gradLetter.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <p className="mt-5 font-hand text-2xl text-crimson">{gradLetter.signature}</p>
          </article>
        </CelebrationCardFrame>

        {/* Right: Stitched V-Flap Archival Envelope Pocket with Emerging Polaroids */}
        <div className="relative flex flex-col items-center md:col-span-5">
          <div className="relative w-full max-w-[310px] pt-14">
            {/* Emerging Polaroid 1 (Back) */}
            <motion.button
              type="button"
              animate={{ y: gradLifted ? -34 : -8, rotate: gradLifted ? -9 : -5 }}
              transition={POLAROID_SPRING}
              onClick={() => onOpenPhoto(nersPhoto.id)}
              aria-label={`Lihat foto ${nersPhoto.title}`}
              className="absolute left-3 top-2 z-10 w-44 rounded bg-white p-2 pb-5 shadow-polaroid"
            >
              <div className="aspect-square overflow-hidden bg-paper-aged">
                <MemoryImage item={nersPhoto} className="h-full w-full object-cover" />
              </div>
              <p className="mt-1.5 font-hand text-base text-ink text-center">Semangat Ners!</p>
            </motion.button>

            {/* Emerging Polaroid 2 (Front) */}
            <motion.button
              type="button"
              animate={{ y: gradLifted ? -44 : -14, rotate: gradLifted ? 6 : 3 }}
              transition={POLAROID_SPRING}
              onClick={() => onOpenPhoto(gradPhoto.id)}
              aria-label={`Lihat foto ${gradPhoto.title}`}
              className="relative z-20 ml-auto mr-2 w-52 rounded bg-white p-2.5 pb-6 shadow-polaroid hover:shadow-polaroid-lift"
            >
              <WashiTapeStrip
                variant="gold"
                className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-3"
              />
              <div className="aspect-[4/5] overflow-hidden bg-paper-aged">
                <MemoryImage item={gradPhoto} className="h-full w-full object-cover" />
              </div>
              <p className="mt-2 font-hand text-lg font-bold text-crimson text-center">
                {CELEBRATION_META.currentTitle}
              </p>
            </motion.button>

            {/* Stitched V-Flap Archival Envelope Pocket */}
            <div className="relative z-30 -mt-16 overflow-hidden rounded-b-2xl rounded-t-md border-2 border-gold/45 bg-paper-aged px-4 pb-4 pt-5 text-center shadow-paper">
              <svg
                viewBox="0 0 310 34"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full"
              >
                <path d="M0 0 L155 26 L310 0" fill="none" stroke="#C99A45" strokeWidth="1.6" strokeDasharray="5 4" />
              </svg>
              <button
                type="button"
                onClick={() => {
                  playSfx('pageflip');
                  setGradLifted((v) => !v);
                }}
                className="relative z-10 min-h-[44px] w-full rounded-xl bg-crimson/10 px-3 py-2 text-xs font-semibold text-crimson hover:bg-crimson/15"
              >
                {gradLifted ? 'Rapikan Foto Wisuda' : 'Intip Foto Wisuda & Profesi Ners'}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* SPREAD B: Anniversary 06 Januari (Asymmetric Reversed + Flickable Polaroid Stack) */}
      <motion.div
        variants={reveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.18 }}
        className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
      >
        {/* Left: Direct Drag / Flick Polaroid Stack */}
        <div className="order-2 flex flex-col items-center md:order-1 md:col-span-5">
          <div className="relative h-[335px] w-[265px] sm:w-[290px]">
            <StarSticker className="absolute -left-5 -top-3 z-30 h-8 w-8 -rotate-12 sticker-diecut" />
            {annivPhotos.map((photo, idx) => {
              const offset = (idx - topAnnivIdx + annivPhotos.length) % annivPhotos.length;
              const isFront = offset === 0;
              return (
                <motion.div
                  key={photo.id}
                  drag={isFront && !prefersReducedMotion ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.45}
                  onDragEnd={(_, info) => {
                    if (isFront && (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 350)) {
                      advanceAnnivStack();
                    }
                  }}
                  animate={{
                    rotate: offset === 0 ? -2 : offset === 1 ? 5 : offset === 2 ? -6 : 3,
                    x: offset * 9,
                    y: offset * 7,
                    scale: 1 - offset * 0.04,
                    zIndex: annivPhotos.length - offset,
                  }}
                  transition={POLAROID_SPRING}
                  className={`absolute inset-0 rounded-md border border-paper-border bg-white p-3 pb-7 shadow-polaroid ${
                    isFront ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (isFront ? onOpenPhoto(photo.id) : setTopAnnivIdx(idx))}
                    aria-label={isFront ? `Perbesar ${photo.title}` : `Pilih foto ${photo.title}`}
                    className="block h-full w-full text-left"
                  >
                    <div className="h-[235px] w-full overflow-hidden rounded-sm bg-paper-aged">
                      <MemoryImage item={photo} className="h-full w-full object-cover pointer-events-none" />
                    </div>
                    <p className="mt-2.5 truncate font-hand text-xl font-bold text-ink">
                      {photo.title}
                    </p>
                  </button>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={advanceAnnivStack}
              className="min-h-[44px] rounded-full border border-paper/35 bg-crimson-deep px-5 py-2 text-xs font-semibold text-paper hover:bg-crimson-deep/85"
            >
              Geser / Flick Polaroid ({topAnnivIdx + 1}/{annivPhotos.length})
            </button>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {annivPhotos.map((p, i) => (
                <span
                  key={p.id}
                  className={`h-1.5 rounded-full transition-all ${
                    i === topAnnivIdx ? 'w-5 bg-gold-light' : 'w-1.5 bg-paper/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Anniversary Editorial Letter with Floral Bouquet Frame */}
        <CelebrationCardFrame theme="anniversary" className="order-1 md:order-2 md:col-span-7">
          <article className="paper-grain relative rounded-2xl border-2 border-gold/40 p-6 sm:p-8 text-ink shadow-paper">
            <PostmarkStamp
              topText="06 JAN · ANNIV"
              bottomText="DENNY & RIMA"
              tone="crimson"
              className="pointer-events-none absolute right-4 bottom-4 hidden h-14 w-24 opacity-55 sm:block"
            />
            <p className="font-hand text-xl font-bold text-crimson">{annivLetter.tag}</p>
            <h2 className="mt-1 font-serif text-[clamp(1.6rem,3.6vw,2.25rem)] font-bold leading-tight text-ink">
              {annivLetter.heading}
            </h2>
            <HandDrawnTitleAccent color="#9E1B24" className="mt-1 w-36 h-2.5" />
            <p className="mt-3 inline-block rounded-full bg-gold-deep/10 px-3 py-1 text-xs font-semibold text-gold-deep">
              {annivLetter.dateLabel}
            </p>

            <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-ink">
              {annivLetter.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <p className="mt-5 font-hand text-2xl text-crimson">{annivLetter.signature}</p>
          </article>
        </CelebrationCardFrame>
      </motion.div>
    </section>
  );
}
