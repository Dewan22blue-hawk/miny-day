import { useState } from 'react';
import { motion } from 'framer-motion';
import { CELEBRATION_META, MEMORIES, SCRAPBOOK_LETTERS } from '../../data/memories';
import { MemoryImage } from '../../components/common/MemoryImage';
import { NursingGradBadgeArt, StarSticker } from './ScrapbookArt';

interface EnvelopeLetterSpreadsProps {
  onOpenPhoto: (memoryId: string) => void;
}

export function EnvelopeLetterSpreads({ onOpenPhoto }: EnvelopeLetterSpreadsProps) {
  const gradLetter = SCRAPBOOK_LETTERS.graduation;
  const annivLetter = SCRAPBOOK_LETTERS.anniversary;

  const gradPhoto = MEMORIES.find((m) => m.id === 'mem-05') ?? MEMORIES[4];
  const nersPhoto = MEMORIES.find((m) => m.id === 'mem-07') ?? MEMORIES[6];
  const annivPhotos = MEMORIES.filter((m) => m.chapter === 'anniversary').slice(0, 3);

  const [gradLifted, setGradLifted] = useState(false);
  const [topAnnivIdx, setTopAnnivIdx] = useState(0);

  return (
    <section
      aria-label="Surat wisuda S.Kep., Profesi Ners, dan Anniversary 06 Januari"
      className="mx-auto w-full max-w-5xl space-y-12 px-4 py-8 sm:px-6 sm:py-12"
    >
      {/* SPREAD A: Wisuda S1 Keperawatan (S.Kep.) & Profesi Ners */}
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
        {/* Left: Editorial Letter Card */}
        <article className="paper-grain relative rounded-2xl border border-paper-border p-6 sm:p-8 text-ink shadow-paper md:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-hand text-xl font-bold text-gold-deep">{gradLetter.tag}</p>
              <h2 className="mt-1 font-serif text-[clamp(1.6rem,3.6vw,2.25rem)] font-bold leading-tight text-ink">
                {gradLetter.heading}
              </h2>
            </div>
            <NursingGradBadgeArt className="h-14 w-16 shrink-0" />
          </div>

          <p className="mt-2 inline-block rounded-full bg-crimson/10 px-3 py-1 text-xs font-semibold text-crimson">
            {gradLetter.dateLabel}
          </p>

          <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-ink">
            {gradLetter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <p className="mt-5 font-hand text-2xl text-crimson">{gradLetter.signature}</p>
        </article>

        {/* Right: Interactive Paper Envelope with Emerging Polaroids */}
        <div className="relative flex flex-col items-center md:col-span-5">
          <div className="relative w-full max-w-[310px] pt-14">
            {/* Emerging Polaroid 1 (Back) */}
            <motion.button
              type="button"
              animate={{ y: gradLifted ? -34 : -8, rotate: gradLifted ? -9 : -5 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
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
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={() => onOpenPhoto(gradPhoto.id)}
              aria-label={`Lihat foto ${gradPhoto.title}`}
              className="relative z-20 ml-auto mr-2 w-52 rounded bg-white p-2.5 pb-6 shadow-polaroid hover:shadow-polaroid-lift"
            >
              <div className="aspect-[4/5] overflow-hidden bg-paper-aged">
                <MemoryImage item={gradPhoto} className="h-full w-full object-cover" />
              </div>
              <p className="mt-2 font-hand text-lg font-bold text-crimson text-center">
                {CELEBRATION_META.currentTitle}
              </p>
            </motion.button>

            {/* Front Paper Envelope Pocket */}
            <div
              onMouseEnter={() => setGradLifted(true)}
              onMouseLeave={() => setGradLifted(false)}
              className="relative z-30 -mt-16 rounded-b-2xl rounded-t-md border border-paper-border bg-paper-aged px-4 py-4 text-center shadow-paper"
            >
              <button
                type="button"
                onClick={() => setGradLifted((v) => !v)}
                className="min-h-[44px] w-full rounded-xl bg-crimson/10 px-3 py-2 text-xs font-semibold text-crimson hover:bg-crimson/15"
              >
                {gradLifted ? 'Rapikan Foto Wisuda' : 'Intip Foto Wisuda & Profesi Ners'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SPREAD B: Anniversary 06 Januari (Asymmetric Reversed) */}
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
        {/* Left: Interactive Stacked Polaroids */}
        <div className="order-2 flex flex-col items-center md:order-1 md:col-span-5">
          <div className="relative h-[330px] w-[265px] sm:w-[290px]">
            <StarSticker className="absolute -left-5 -top-3 z-30 h-8 w-8 -rotate-12" />
            {annivPhotos.map((photo, idx) => {
              const offset = (idx - topAnnivIdx + annivPhotos.length) % annivPhotos.length;
              const isFront = offset === 0;
              return (
                <motion.div
                  key={photo.id}
                  animate={{
                    rotate: offset === 0 ? -2 : offset === 1 ? 5 : -7,
                    x: offset * 10,
                    y: offset * 8,
                    scale: 1 - offset * 0.04,
                    zIndex: annivPhotos.length - offset,
                  }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="absolute inset-0 rounded-md border border-paper-border bg-white p-3 pb-7 shadow-polaroid"
                >
                  <button
                    type="button"
                    onClick={() => (isFront ? onOpenPhoto(photo.id) : setTopAnnivIdx(idx))}
                    aria-label={isFront ? `Perbesar ${photo.title}` : `Pilih foto ${photo.title}`}
                    className="block h-full w-full text-left"
                  >
                    <div className="h-[235px] w-full overflow-hidden rounded-sm bg-paper-aged">
                      <MemoryImage item={photo} className="h-full w-full object-cover" />
                    </div>
                    <p className="mt-2.5 truncate font-hand text-xl font-bold text-ink">
                      {photo.title}
                    </p>
                  </button>
                </motion.div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setTopAnnivIdx((prev) => (prev + 1) % annivPhotos.length)}
            className="mt-5 min-h-[44px] rounded-full border border-paper/35 bg-crimson-deep px-5 py-2 text-xs font-semibold text-paper hover:bg-crimson-deep/85"
          >
            Geser Tumpukan Polaroid ({topAnnivIdx + 1}/{annivPhotos.length})
          </button>
        </div>

        {/* Right: Anniversary Editorial Letter */}
        <article className="paper-grain order-1 rounded-2xl border border-paper-border p-6 sm:p-8 text-ink shadow-paper md:order-2 md:col-span-7">
          <p className="font-hand text-xl font-bold text-crimson">{annivLetter.tag}</p>
          <h2 className="mt-1 font-serif text-[clamp(1.6rem,3.6vw,2.25rem)] font-bold leading-tight text-ink">
            {annivLetter.heading}
          </h2>
          <p className="mt-2 inline-block rounded-full bg-gold-deep/10 px-3 py-1 text-xs font-semibold text-gold-deep">
            {annivLetter.dateLabel}
          </p>

          <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-ink">
            {annivLetter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <p className="mt-5 font-hand text-2xl text-crimson">{annivLetter.signature}</p>
        </article>
      </div>
    </section>
  );
}
