import { useState } from 'react';
import { motion } from 'framer-motion';
import { EnvelopeHero } from './EnvelopeHero';
import { SpiralNotebookSpread } from './SpiralNotebookSpread';
import { EnvelopeLetterSpreads } from './EnvelopeLetterSpreads';
import { FilmstripRoll } from './FilmstripRoll';
import { PostageClosingCard } from './PostageClosingCard';

interface ScrapbookViewProps {
  onEnterMuseum: () => void;
  onOpenPlaylist: () => void;
  onOpenPhoto: (memoryId: string) => void;
}

export default function ScrapbookView({
  onEnterMuseum,
  onOpenPlaylist,
  onOpenPhoto,
}: ScrapbookViewProps) {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  const scrollToNotebook = () => {
    const el = document.getElementById('scrapbook-notebook');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="crimson-linen min-h-[100dvh] w-full text-paper">
      <EnvelopeHero
        opened={envelopeOpened}
        onOpen={() => setEnvelopeOpened(true)}
        onScrollToScrapbook={scrollToNotebook}
      />

      {envelopeOpened && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <SpiralNotebookSpread onOpenPhoto={onOpenPhoto} />
          <EnvelopeLetterSpreads onOpenPhoto={onOpenPhoto} />
          <FilmstripRoll onOpenPhoto={onOpenPhoto} />
          <PostageClosingCard
            onEnterMuseum={onEnterMuseum}
            onOpenPlaylist={onOpenPlaylist}
            onOpenPhoto={onOpenPhoto}
          />
        </motion.div>
      )}
    </div>
  );
}
