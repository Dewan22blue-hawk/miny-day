import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import type { MemoryItem } from '../../types/celebration';
import { EnvelopeHero } from './EnvelopeHero';
import { SpiralNotebookSpread } from './SpiralNotebookSpread';
import { EnvelopeLetterSpreads } from './EnvelopeLetterSpreads';
import { FilmstripRoll } from './FilmstripRoll';
import { AlbumCarouselShowcase } from './AlbumCarouselShowcase';
import { PelaminanVisionSection } from './PelaminanVisionSection';
import { PostageClosingCard } from './PostageClosingCard';
import { RimaGlowUpTransition } from '../../components/gallery/RimaGlowUpTransition';
import { RecapAlbumModal } from '../../components/gallery/RecapAlbumModal';
import { SCRAPBOOK_CHAPTERS } from './scrapbookMotion';

// In-memory state: always starts CLOSED on fresh page load/refresh,
// stays open only when switching tabs inside the same visit.
let envelopeOpenedInVisit = false;

interface ScrapbookViewProps {
  onEnterMuseum: () => void;
  onOpenPlaylist: () => void;
  onOpenPhoto: (memoryId: string) => void;
  onOpenAlbumPhoto: (items: MemoryItem[], index: number) => void;
}

function ChapterDivider({ num, title }: { num: string; title: string }) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-4xl items-center gap-3 px-6 py-2 text-gold-light/70"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-light/40 to-gold-light/40" />
      <span className="font-mono text-[10px] font-bold tracking-widest uppercase">
        {num} / {title}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold-light/40 to-gold-light/40" />
    </div>
  );
}

export default function ScrapbookView({
  onEnterMuseum,
  onOpenPlaylist,
  onOpenPhoto,
  onOpenAlbumPhoto,
}: ScrapbookViewProps) {
  const [envelopeOpened, setEnvelopeOpened] = useState<boolean>(() => envelopeOpenedInVisit);
  const [recapOpen, setRecapOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(SCRAPBOOK_CHAPTERS[0].id);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  const handleOpenEnvelope = () => {
    envelopeOpenedInVisit = true;
    setEnvelopeOpened(true);
  };

  const handleResetEnvelope = () => {
    envelopeOpenedInVisit = false;
    setEnvelopeOpened(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Observe active chapter for the floating Bookmark Chapter Rail
  useEffect(() => {
    if (!envelopeOpened || typeof IntersectionObserver === 'undefined') return;
    const elements = SCRAPBOOK_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapterId(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [envelopeOpened]);

  return (
    <div className="crimson-linen min-h-[100dvh] w-full overflow-x-clip text-paper">
      {/* Top Gold Hairline Scroll Progress Bar */}
      {envelopeOpened && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: 'left center' }}
          className="fixed inset-x-0 top-0 z-40 h-1 bg-gold-light/90"
        />
      )}

      {/* Desktop Right-Edge Bookmark Chapter Rail */}
      {envelopeOpened && (
        <aside
          aria-label="Navigasi bab scrapbook"
          className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1.5 rounded-2xl border border-gold-light/30 bg-crimson-deep/85 p-1.5 shadow-dock backdrop-blur-md xl:flex"
        >
          {SCRAPBOOK_CHAPTERS.map((ch) => {
            const active = activeChapterId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToSection(ch.id)}
                aria-current={active ? 'location' : undefined}
                className={`group flex min-h-[34px] items-center gap-2 rounded-xl px-2.5 py-1 text-left text-[11px] font-semibold transition-colors ${active
                    ? 'bg-gold-light text-ink shadow-sm'
                    : 'text-paper/80 hover:bg-white/10 hover:text-paper'
                  }`}
              >
                <span className="font-mono text-[10px] opacity-80">{ch.num}</span>
                <span>{ch.shortLabel}</span>
              </button>
            );
          })}
        </aside>
      )}

      <EnvelopeHero
        opened={envelopeOpened}
        onOpen={handleOpenEnvelope}
        onReset={handleResetEnvelope}
        onScrollToScrapbook={() => scrollToSection('scrapbook-notebook')}
      />

      {envelopeOpened && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <ChapterDivider num="01" title="Flipbook 3D" />
          <SpiralNotebookSpread onOpenPhoto={onOpenPhoto} />

          <ChapterDivider num="02" title="Wisuda S.Kep. & Anniversary" />
          <EnvelopeLetterSpreads onOpenPhoto={onOpenPhoto} />

          <ChapterDivider num="03" title="Rima Then & Now" />
          <RimaGlowUpTransition compact />

          <ChapterDivider num="04" title="Candid Roll 35mm" />
          <FilmstripRoll
            onOpenPhoto={onOpenPhoto}
            onOpenRecap={() => setRecapOpen(true)}
          />

          <ChapterDivider num="05" title="Album Per Perjalanan" />
          <AlbumCarouselShowcase
            onOpenAlbumPhoto={onOpenAlbumPhoto}
            onOpenRecap={() => setRecapOpen(true)}
          />

          <ChapterDivider num="06" title="Bismillah 2029" />
          <PelaminanVisionSection onOpenPhoto={onOpenPhoto} />

          <ChapterDivider num="07" title="Kaset & Museum Denara" />
          <PostageClosingCard
            onEnterMuseum={onEnterMuseum}
            onOpenPlaylist={onOpenPlaylist}
            onOpenPhoto={onOpenPhoto}
          />
        </motion.div>
      )}

      <RecapAlbumModal open={recapOpen} onClose={() => setRecapOpen(false)} />
    </div>
  );
}
