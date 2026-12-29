import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AudioProvider } from './context/AudioContext';
import { useThemeColor } from './hooks/useThemeColor';
import { NavigationDock } from './components/layout/NavigationDock';
import { CassetteMiniPlayer } from './components/layout/CassetteMiniPlayer';
import { PlaylistDrawer } from './components/layout/PlaylistDrawer';
import { ModuleLoader } from './components/layout/ModuleLoader';
import { PhotoLightbox } from './components/layout/PhotoLightbox';
import { MEMORIES } from './data/memories';
import type { MemoryItem, ModuleId } from './types/celebration';

const ScrapbookView = lazy(() => import('./modules/scrapbook/ScrapbookView'));
const PythonLetterView = lazy(() => import('./modules/python-letter/PythonLetterView'));
const BouquetView = lazy(() => import('./modules/ascii-bouquet/BouquetView'));
const MuseumView = lazy(() => import('./modules/museum-game/MuseumView'));
const GalleryView = lazy(() => import('./modules/gallery/GalleryView'));

const VALID_MODULES: ModuleId[] = ['scrapbook', 'python', 'bouquet', 'museum', 'gallery'];

function readHashModule(): ModuleId {
  const hash = window.location.hash.replace('#', '') as ModuleId;
  return VALID_MODULES.includes(hash) ? hash : 'scrapbook';
}

function CelebrationShell() {
  const [activeModule, setActiveModule] = useState<ModuleId>(readHashModule);
  const [pythonInitialStage, setPythonInitialStage] = useState<1 | 2 | 3 | 4>(1);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{ items: MemoryItem[]; index: number } | null>(
    null,
  );

  useThemeColor(activeModule);

  useEffect(() => {
    const onHashChange = () => setActiveModule(readHashModule());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (next: ModuleId, options?: { pythonStage?: 1 | 2 | 3 | 4 }) => {
    if (next === 'python') {
      setPythonInitialStage(options?.pythonStage ?? 1);
    }
    setActiveModule(next);
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openLightbox = (items: MemoryItem[], index: number) => {
    setLightboxState({ items, index });
  };

  const isMuseum = activeModule === 'museum';

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip">
      {!isMuseum && (
        <CassetteMiniPlayer
          activeModule={activeModule}
          onOpenPlaylist={() => setPlaylistOpen(true)}
          compact={activeModule === 'bouquet'}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.main
          key={activeModule}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="min-h-[100dvh] w-full"
        >
          {activeModule === 'scrapbook' && (
            <Suspense
              fallback={
                <ModuleLoader
                  title="Membuka Scrapbook Denny & Rima"
                  subtitle="Menyiapkan amplop dan kenangan 06 Januari untuk kamu..."
                />
              }
            >
              <ScrapbookView
                onEnterMuseum={() => navigateTo('museum')}
                onOpenPlaylist={() => setPlaylistOpen(true)}
                onOpenPhoto={(memoryId) => {
                  const idx = MEMORIES.findIndex((m) => m.id === memoryId);
                  openLightbox(MEMORIES, idx >= 0 ? idx : 0);
                }}
                onOpenAlbumPhoto={(items, index) => openLightbox(items, index)}
              />
            </Suspense>
          )}

          {activeModule === 'python' && (
            <Suspense
              fallback={
                <ModuleLoader
                  dark
                  title="Menyiapkan Love Letter in Python"
                  subtitle="Memuat animasi segel hati dan partikel mawar ASCII..."
                />
              }
            >
              <PythonLetterView initialStage={pythonInitialStage} />
            </Suspense>
          )}

          {activeModule === 'bouquet' && (
            <Suspense
              fallback={
                <ModuleLoader
                  dark
                  title="Merangkai Buket 3D iloveyourima"
                  subtitle="Menyusun ribuan huruf menjadi mawar yang tidak akan pernah layu..."
                />
              }
            >
              <BouquetView onGoToCake={() => navigateTo('python', { pythonStage: 4 })} />
            </Suspense>
          )}

          {activeModule === 'museum' && (
            <Suspense
              fallback={
                <ModuleLoader
                  title="Membuka Pintu Museum Galeri Denara"
                  subtitle="Menyiapkan aula kenangan 3D untuk Rima dan Denny..."
                />
              }
            >
              <MuseumView
                onExit={() => navigateTo('scrapbook')}
                onOpenPlaylist={() => setPlaylistOpen(true)}
              />
            </Suspense>
          )}

          {activeModule === 'gallery' && (
            <Suspense
              fallback={
                <ModuleLoader
                  title="Membuka Galeri Denny & Rima"
                  subtitle="Menyusun album foto 22nd Birthday, S.Kep., dan Anniversary..."
                />
              }
            >
              <GalleryView onOpenPhoto={(items, index) => openLightbox(items, index)} />
            </Suspense>
          )}
        </motion.main>
      </AnimatePresence>

      <NavigationDock activeModule={activeModule} onSelect={navigateTo} hidden={isMuseum} />

      <PlaylistDrawer open={playlistOpen} onClose={() => setPlaylistOpen(false)} />

      <PhotoLightbox
        items={lightboxState?.items ?? []}
        activeIndex={lightboxState?.index ?? null}
        onClose={() => setLightboxState(null)}
        onNavigate={(nextIndex) =>
          setLightboxState((prev) => (prev ? { ...prev, index: nextIndex } : null))
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <CelebrationShell />
    </AudioProvider>
  );
}
