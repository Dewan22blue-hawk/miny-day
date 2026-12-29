import { useEffect, useRef } from 'react';
import { Cake, Eye, GraduationCap, Images, ListMusic, LogOut } from 'lucide-react';
import type { MuseumCollectionId, MuseumExhibitPlacement } from './museumLayout';
import { MUSEUM_COLLECTIONS } from './museumLayout';

interface MuseumHudProps {
  exhibits: MuseumExhibitPlacement[];
  activeCollection: MuseumCollectionId;
  wingName: string;
  wearingToga: boolean;
  nearbyExhibit: MuseumExhibitPlacement | null;
  nearCake: boolean;
  candlesLit: boolean;
  cakeSliced: boolean;
  rimaPosRef: React.MutableRefObject<{ x: number; z: number }>;
  dennyPosRef: React.MutableRefObject<{ x: number; z: number }>;
  onCycleCollection: () => void;
  onToggleToga: () => void;
  onInspectNearby: () => void;
  onOpenCakeModal: () => void;
  onOpenPlaylist: () => void;
  onExit: () => void;
}

export function MuseumHud({
  exhibits,
  activeCollection,
  wingName,
  wearingToga,
  nearbyExhibit,
  nearCake,
  candlesLit,
  cakeSliced,
  rimaPosRef,
  dennyPosRef,
  onCycleCollection,
  onToggleToga,
  onInspectNearby,
  onOpenCakeModal,
  onOpenPlaylist,
  onExit,
}: MuseumHudProps) {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const collectionLabel =
    MUSEUM_COLLECTIONS.find((c) => c.id === activeCollection)?.label ?? 'Highlight & Kita';

  // Lightweight 2D minimap radar loop
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(246, 241, 234, 0.92)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(36, 31, 28, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);

      const toX = (wx: number) => ((wx + 10) / 20) * (w - 14) + 7;
      const toY = (wz: number) => ((wz + 8) / 16) * (h - 14) + 7;

      // Center pedestal
      ctx.fillStyle = 'rgba(201, 154, 69, 0.45)';
      ctx.beginPath();
      ctx.arc(toX(0), toY(-0.5), 6, 0, Math.PI * 2);
      ctx.fill();

      // Exhibits
      ctx.fillStyle = '#8A621B';
      for (const ex of exhibits) {
        ctx.fillRect(toX(ex.position[0]) - 2, toY(ex.position[2]) - 2, 4, 4);
      }

      // Denny dot
      ctx.fillStyle = '#273242';
      ctx.beginPath();
      ctx.arc(toX(dennyPosRef.current.x), toY(dennyPosRef.current.z), 4, 0, Math.PI * 2);
      ctx.fill();

      // Rima dot
      ctx.fillStyle = '#9E1B24';
      ctx.beginPath();
      ctx.arc(toX(rimaPosRef.current.x), toY(rimaPosRef.current.z), 4.8, 0, Math.PI * 2);
      ctx.fill();

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [dennyPosRef, rimaPosRef, exhibits]);

  return (
    <>
      {/* Top Bar HUD */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-3 pt-safe sm:px-5">
        {/* Top-Left: Wing Name + Compact Floorplan Radar */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-museum-ink/15 bg-museum-wall/90 p-2 text-museum-ink shadow-dock backdrop-blur-md">
          <canvas
            ref={radarCanvasRef}
            width={76}
            height={60}
            aria-label="Peta mini Museum Galeri Denara"
            className="hidden sm:block rounded-lg border border-museum-ink/15"
          />
          <div className="px-1.5">
            <p className="font-mono text-[10px] font-bold uppercase text-crimson">
              Museum Galeri Denara
            </p>
            <p className="font-serif text-base sm:text-lg font-bold leading-tight text-museum-ink">
              {wingName}
            </p>
            <p className="hidden md:block text-[11px] text-ink-muted">
              WASD / Panah: Jalan · Drag: Putar Kamera · E / Klik: Lihat Foto
            </p>
          </div>
        </div>

        {/* Top-Right: Switch Wall Photos + Toga Toggle + Playlist + Exit */}
        <div className="pointer-events-auto flex flex-wrap justify-end items-center gap-1.5">
          <button
            type="button"
            onClick={onCycleCollection}
            aria-label={`Ganti koleksi foto dinding museum. Aktif: ${collectionLabel}`}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gold-light/70 bg-gold-light px-3 py-2 text-xs font-bold text-ink shadow-sm hover:opacity-95"
          >
            <Images className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{collectionLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleToga}
            aria-pressed={wearingToga}
            aria-label={wearingToga ? 'Lepas toga S.Kep.' : 'Pakai toga S.Kep.'}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-sm transition-colors ${
              wearingToga
                ? 'border-crimson bg-crimson text-paper'
                : 'border-museum-ink/20 bg-museum-wall/95 text-museum-ink hover:bg-paper'
            }`}
          >
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{wearingToga ? 'Toga S.Kep. ON' : 'Pakai Toga'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlaylist}
            aria-label="Buka playlist musik"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-museum-ink/20 bg-museum-wall/95 text-museum-ink shadow-sm hover:bg-paper"
          >
            <ListMusic className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExit}
            aria-label="Keluar dari Museum Galeri Denara"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-museum-ink px-3.5 py-2 text-xs font-semibold text-paper shadow-sm hover:bg-ink"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Contextual Interact Button (Bottom-Right) */}
      {(nearbyExhibit || nearCake) && (
        <div className="pointer-events-none fixed bottom-0 right-3 z-30 pb-safe sm:right-6">
          {nearbyExhibit ? (
            <button
              type="button"
              onClick={onInspectNearby}
              className="pointer-events-auto mb-3 flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 border-gold-light bg-crimson px-5 py-3 text-left text-paper shadow-2xl transition-transform active:scale-95"
            >
              <Eye className="h-5 w-5 shrink-0 text-gold-light" aria-hidden="true" />
              <div>
                <span className="block text-xs font-bold leading-tight">Lihat Foto</span>
                <span className="block max-w-[140px] truncate text-[11px] text-paper/85">
                  {nearbyExhibit.memory.title}
                </span>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCakeModal}
              className="pointer-events-auto mb-3 flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 border-gold-light bg-crimson px-5 py-3 text-left text-paper shadow-2xl transition-transform active:scale-95"
            >
              <Cake className="h-5 w-5 shrink-0 text-gold-light" aria-hidden="true" />
              <div>
                <span className="block text-xs font-bold leading-tight">
                  {candlesLit
                    ? 'Tiup Lilin Kue 22'
                    : !cakeSliced
                      ? 'Potong Kue Pertama'
                      : 'Kue Ulang Tahun 22'}
                </span>
                <span className="block max-w-[160px] truncate text-[11px] text-paper/85">
                  Pedestal Atrium DENARA
                </span>
              </div>
            </button>
          )}
        </div>
      )}
    </>
  );
}
