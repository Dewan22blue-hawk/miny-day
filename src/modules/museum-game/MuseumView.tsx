import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { MuseumEnvironment } from './MuseumEnvironment';
import { DennyCompanion, RimaCharacter } from './Characters';
import { PlayerController } from './PlayerController';
import { VirtualJoystick } from './VirtualJoystick';
import { MuseumHud } from './MuseumHud';
import { ExhibitModal } from './ExhibitModal';
import { MuseumCakeModal } from './MuseumCakeModal';
import {
  MUSEUM_COLLECTIONS,
  buildMuseumExhibits,
  type MuseumCollectionId,
  type MuseumExhibitPlacement,
} from './museumLayout';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import { useAudioPlayer } from '../../context/AudioContext';

interface MuseumViewProps {
  onExit: () => void;
  onOpenPlaylist: () => void;
}

export default function MuseumView({ onExit, onOpenPlaylist }: MuseumViewProps) {
  const profile = useDeviceProfile();
  const { playSfx } = useAudioPlayer();

  const [doorsOpen, setDoorsOpen] = useState(false);
  const [wearingToga, setWearingToga] = useState(true);
  const [activeCollection, setActiveCollection] = useState<MuseumCollectionId>('curated');
  const [wingName, setWingName] = useState('Atrium Utama DENARA');
  const [nearbyExhibit, setNearbyExhibit] = useState<MuseumExhibitPlacement | null>(null);
  const [activeExhibit, setActiveExhibit] = useState<MuseumExhibitPlacement | null>(null);
  const [nearCake, setNearCake] = useState(false);
  const [cakeModalOpen, setCakeModalOpen] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [cakeSliced, setCakeSliced] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const exhibits = useMemo(() => buildMuseumExhibits(activeCollection), [activeCollection]);

  const cycleCollection = useCallback(() => {
    playSfx('click');
    setNearbyExhibit(null);
    setActiveExhibit(null);
    setActiveCollection((curr) => {
      const idx = MUSEUM_COLLECTIONS.findIndex((c) => c.id === curr);
      return MUSEUM_COLLECTIONS[(idx + 1) % MUSEUM_COLLECTIONS.length].id;
    });
  }, [playSfx]);

  const rimaRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0);
  const joystickRef = useRef({ x: 0, y: 0 });
  const orbitDeltaRef = useRef({ yaw: 0, pitch: 0 });
  const rimaPosRef = useRef({ x: 0, z: 4.4 });
  const dennyPosRef = useRef({ x: 1.35, z: 4.9 });
  const dragPointerRef = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDoorsOpen(true), 420);
    return () => window.clearTimeout(t);
  }, []);

  const handleInspectNearby = useCallback(() => {
    if (nearbyExhibit) {
      playSfx('shutter');
      setActiveExhibit(nearbyExhibit);
    }
  }, [nearbyExhibit, playSfx]);

  const handleSelectExhibit = useCallback(
    (placement: MuseumExhibitPlacement) => {
      playSfx('shutter');
      setActiveExhibit(placement);
    },
    [playSfx],
  );

  return (
    <div
      className="relative h-[100dvh] w-full overflow-hidden bg-museum-wall touch-none select-none"
      onPointerDown={(e) => {
        if (activeExhibit) return;
        dragPointerRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragPointerRef.current || dragPointerRef.current.id !== e.pointerId) return;
        const dx = e.clientX - dragPointerRef.current.x;
        const dy = e.clientY - dragPointerRef.current.y;
        dragPointerRef.current.x = e.clientX;
        dragPointerRef.current.y = e.clientY;
        orbitDeltaRef.current.yaw += dx * 0.006;
        orbitDeltaRef.current.pitch += dy * 0.004;
      }}
      onPointerUp={(e) => {
        if (dragPointerRef.current?.id === e.pointerId) {
          dragPointerRef.current = null;
        }
      }}
      onPointerCancel={() => {
        dragPointerRef.current = null;
      }}
    >
      {/* 3D WebGL Museum Canvas */}
      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-museum-ink">
          <h2 className="font-serif text-2xl font-bold">Museum 3D sedang memulihkan layar</h2>
          <p className="mt-2 max-w-xs text-sm text-ink-muted">
            Ketuk tombol di bawah untuk kembali masuk ke Museum Galeri Denara.
          </p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="mt-5 min-h-[44px] rounded-full bg-crimson px-5 py-2.5 text-sm font-bold text-paper"
          >
            Muat Ulang Museum
          </button>
        </div>
      ) : (
        <Canvas
          dpr={profile.dpr}
          camera={{ position: [0, 2.7, 8.6], fov: profile.isMobile ? 56 : 50 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <color attach="background" args={['#F6F1EA']} />
          <fog attach="fog" args={['#F6F1EA', 14, 28]} />

          <hemisphereLight args={['#FFF8EE', '#D8C5AE', 1.15]} />
          <directionalLight position={[6, 10, 6]} intensity={0.9} color="#FFF3DC" />
          <pointLight position={[0, 3.8, -0.5]} intensity={1.1} distance={14} color="#FFE5B8" />

          <MuseumEnvironment
            exhibits={exhibits}
            nearbyExhibitId={nearbyExhibit?.memory.id ?? null}
            nearCake={nearCake}
            candlesLit={candlesLit}
            cakeSliced={cakeSliced}
            onSelectExhibit={handleSelectExhibit}
            onOpenCakeModal={() => {
              playSfx('click');
              setCakeModalOpen(true);
            }}
          />

          <RimaCharacter
            groupRef={rimaRef}
            speedRef={speedRef}
            wearingToga={wearingToga}
          />

          <DennyCompanion
            rimaRef={rimaRef}
            dennyPosRef={dennyPosRef}
            hideBubble={Boolean(activeExhibit || cakeModalOpen)}
          />

          <PlayerController
            exhibits={exhibits}
            rimaRef={rimaRef}
            speedRef={speedRef}
            joystickRef={joystickRef}
            orbitDeltaRef={orbitDeltaRef}
            rimaPosRef={rimaPosRef}
            activeModal={activeExhibit}
            cakeModalOpen={cakeModalOpen}
            onNearbyChange={setNearbyExhibit}
            onNearCakeChange={setNearCake}
            onWingChange={setWingName}
            onInspectNearby={handleInspectNearby}
            onInteractCake={() => {
              playSfx('click');
              setCakeModalOpen(true);
            }}
          />
        </Canvas>
      )}

      {/* Museum Minimal HUD */}
      <MuseumHud
        exhibits={exhibits}
        activeCollection={activeCollection}
        wingName={wingName}
        wearingToga={wearingToga}
        nearbyExhibit={nearbyExhibit}
        nearCake={nearCake}
        candlesLit={candlesLit}
        cakeSliced={cakeSliced}
        rimaPosRef={rimaPosRef}
        dennyPosRef={dennyPosRef}
        onCycleCollection={cycleCollection}
        onToggleToga={() => {
          playSfx('click');
          setWearingToga((v) => !v);
        }}
        onInspectNearby={handleInspectNearby}
        onOpenCakeModal={() => {
          playSfx('click');
          setCakeModalOpen(true);
        }}
        onOpenPlaylist={onOpenPlaylist}
        onExit={onExit}
      />

      {/* Mobile / Touch Virtual Joystick (Bottom-Left) */}
      <div className="pointer-events-none fixed bottom-0 left-3 z-30 pb-safe sm:left-5">
        <div className="pointer-events-auto mb-3 flex flex-col items-center gap-1">
          <VirtualJoystick joystickRef={joystickRef} />
          <span className="rounded-full bg-museum-ink/75 px-2.5 py-0.5 text-[10px] font-medium text-paper sm:hidden">
            Geser kanan untuk putar kamera
          </span>
        </div>
      </div>

      {/* Exhibit Placard Inspection Modal */}
      <ExhibitModal
        exhibits={exhibits}
        exhibit={activeExhibit}
        onClose={() => setActiveExhibit(null)}
        onSelect={(next) => setActiveExhibit(next)}
      />

      {/* Interactive Birthday Cake Modal */}
      <MuseumCakeModal
        open={cakeModalOpen}
        candlesLit={candlesLit}
        cakeSliced={cakeSliced}
        onBlowCandles={() => {
          playSfx('blow');
          setCandlesLit(false);
        }}
        onSliceCake={() => {
          playSfx('chime');
          setCakeSliced(true);
        }}
        onResetCake={() => {
          playSfx('click');
          setCandlesLit(true);
          setCakeSliced(false);
        }}
        onClose={() => setCakeModalOpen(false)}
      />

      {/* Entry Double-Door Opening Transition */}
      <AnimatePresence>
        {!doorsOpen && (
          <div className="pointer-events-none fixed inset-0 z-50 flex">
            <motion.div
              initial={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-1/2 items-center justify-end border-r-2 border-gold-light bg-crimson-deep pr-4 text-paper"
            >
              <span className="font-serif text-2xl sm:text-4xl font-bold tracking-wider">MUSEUM</span>
            </motion.div>
            <motion.div
              initial={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-1/2 items-center justify-start border-l-2 border-gold-light bg-crimson-deep pl-4 text-gold-light"
            >
              <span className="font-serif text-2xl sm:text-4xl font-bold tracking-wider">DENARA</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
