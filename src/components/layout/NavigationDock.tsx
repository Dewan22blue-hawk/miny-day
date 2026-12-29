import { BookHeart, Feather, Flower2, Images, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ModuleId } from '../../types/celebration';
import { useAudioPlayer } from '../../context/AudioContext';

interface NavigationDockProps {
  activeModule: ModuleId;
  onSelect: (module: ModuleId) => void;
  hidden?: boolean;
}

const NAV_ITEMS: { id: ModuleId; label: string; shortLabel: string; icon: typeof BookHeart }[] = [
  { id: 'scrapbook', label: 'Scrapbook', shortLabel: 'Home', icon: BookHeart },
  { id: 'python', label: 'Love Script', shortLabel: 'Surat', icon: Feather },
  { id: 'bouquet', label: '3D Bouquet', shortLabel: 'Buket', icon: Flower2 },
  { id: 'museum', label: 'Museum Denara', shortLabel: 'Museum', icon: Landmark },
  { id: 'gallery', label: 'Galeri Foto', shortLabel: 'Galeri', icon: Images },
];

export function NavigationDock({ activeModule, onSelect, hidden = false }: NavigationDockProps) {
  const { playSfx } = useAudioPlayer();

  if (hidden) return null;

  const isDarkWorld = activeModule === 'python' || activeModule === 'bouquet';

  return (
    <nav
      aria-label="Navigasi utama Denny dan Rima"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-safe pointer-events-none"
    >
      <div
        className={`pointer-events-auto mb-2 flex w-full max-w-md items-center gap-1 rounded-2xl border px-1.5 py-1.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(32,10,20,0.38),inset_0_1px_0_rgba(255,232,242,0.35)] transition-colors sm:w-auto sm:max-w-none ${
          isDarkWorld
            ? 'border-[#FFD4E5]/25 bg-gradient-to-r from-[#24101B]/80 via-[#4F1E36]/65 to-[#8A3B5E]/50 text-[#FFF5F8]'
            : 'border-[#FFDCEB]/35 bg-gradient-to-r from-[#3D1423]/75 via-[#7A2B49]/62 to-[#C26488]/52 text-[#FFF7FA]'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!active) {
                  playSfx('click');
                  onSelect(item.id);
                }
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[44px] min-w-0 flex-1 sm:flex-initial sm:min-w-[86px] flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 rounded-xl px-1.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors ${
                active
                  ? 'text-[#4A1226]'
                  : 'text-[#FFF4F8]/85 hover:text-white active:opacity-80'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#FFF8FB] via-[#FCEAF2] to-[#F7D7E6] shadow-[0_2px_10px_rgba(74,18,38,0.2)]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="relative z-10 sm:hidden leading-none">{item.shortLabel}</span>
              <span className="relative z-10 hidden sm:inline leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
