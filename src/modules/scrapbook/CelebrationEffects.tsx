import { type ReactNode, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';
import {
  BirthdayBuntingArt,
  FloralBouquetCorner,
  LaurelWreathCorner,
  PhotoCornerMount,
  RosePetalSvg,
  StarSticker,
} from './ScrapbookArt';
import { EDITORIAL_EASE } from './scrapbookMotion';

export type CelebrationTheme = 'birthday' | 'graduation' | 'anniversary' | 'all';

interface CelebrationBurstProps {
  burstKey: number;
  theme?: CelebrationTheme;
  className?: string;
}

const BURST_COLORS: Record<CelebrationTheme, string[]> = {
  birthday: ['#E8C574', '#FAF6F0', '#D6323F', '#FF8DA8'],
  graduation: ['#E8C574', '#D4A351', '#FAF6F0', '#9E1B24'],
  anniversary: ['#C94B57', '#E8C574', '#FAF6F0', '#FF8DA8'],
  all: ['#E8C574', '#C94B57', '#FAF6F0', '#D4A351'],
};

export function CelebrationBurst({
  burstKey,
  theme = 'all',
  className = 'pointer-events-none absolute inset-0 z-40 overflow-hidden',
}: CelebrationBurstProps) {
  const { prefersReducedMotion } = useDeviceProfile();

  const particles = useMemo(() => {
    const palette = BURST_COLORS[theme];
    return Array.from({ length: 18 }, (_, i) => {
      const spread = (i - 8.5) * 24 + ((i % 3) - 1) * 16;
      const rise = -110 - (i % 5) * 34;
      const rotate = (i % 2 === 0 ? 1 : -1) * (50 + i * 18);
      const kind: 'petal' | 'star' | 'ribbon' = i % 5 === 0 ? 'star' : i % 3 === 0 ? 'ribbon' : 'petal';
      return {
        id: i,
        x: spread,
        y: rise,
        rotate,
        kind,
        color: palette[i % palette.length],
        delay: (i % 4) * 0.035,
      };
    });
  }, [theme]);

  if (prefersReducedMotion || burstKey <= 0) return null;

  return (
    <div className={className} aria-hidden="true">
      <AnimatePresence>
        <div
          key={burstKey}
          className="relative flex h-full w-full items-center justify-center"
        >
          {particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0.95, x: 0, y: 12, scale: 0.35, rotate: 0 }}
              animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.08, rotate: p.rotate }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.15, delay: p.delay, ease: EDITORIAL_EASE }}
              className="absolute"
            >
              {p.kind === 'star' ? (
                <StarSticker className="h-4 w-4" fill={p.color} />
              ) : p.kind === 'ribbon' ? (
                <span
                  className="block h-3.5 w-1.5 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
              ) : (
                <RosePetalSvg className="h-4 w-4" color={p.color} />
              )}
            </motion.span>
          ))}
        </div>
      </AnimatePresence>
    </div>
  );
}

interface CelebrationCardFrameProps {
  theme?: CelebrationTheme;
  showBunting?: boolean;
  className?: string;
  children: ReactNode;
}

export function CelebrationCardFrame({
  theme = 'all',
  showBunting = false,
  className = '',
  children,
}: CelebrationCardFrameProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Top Optional Birthday Bunting Garland */}
      {(showBunting || theme === 'birthday') && (
        <div className="pointer-events-none absolute -top-4 inset-x-4 z-20 hidden sm:block">
          <BirthdayBuntingArt className="h-8 w-full opacity-90" />
        </div>
      )}

      {/* Corner Archival Ornaments */}
      {(theme === 'anniversary' || theme === 'all' || theme === 'birthday') && (
        <>
          <FloralBouquetCorner className="pointer-events-none absolute -left-3 -top-3 z-20 h-14 w-14 sm:h-16 sm:w-16 sticker-diecut" />
          <FloralBouquetCorner
            flipX
            flipY
            className="pointer-events-none absolute -bottom-3 -right-3 z-20 h-14 w-14 sm:h-16 sm:w-16 sticker-diecut"
          />
        </>
      )}

      {theme === 'graduation' && (
        <>
          <LaurelWreathCorner className="pointer-events-none absolute -left-3 -top-3 z-20 h-14 w-14 sm:h-16 sm:w-16 sticker-diecut" />
          <LaurelWreathCorner
            flipX
            className="pointer-events-none absolute -right-3 -top-3 z-20 h-14 w-14 sm:h-16 sm:w-16 sticker-diecut"
          />
          <PhotoCornerMount
            position="bl"
            className="pointer-events-none absolute bottom-2 left-2 z-20 h-5 w-5 opacity-80"
          />
          <PhotoCornerMount
            position="br"
            className="pointer-events-none absolute bottom-2 right-2 z-20 h-5 w-5 opacity-80"
          />
        </>
      )}

      {/* Main Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function HandDrawnTitleAccent({
  color = '#D4A351',
  className = 'mt-1.5 w-36 sm:w-44 h-2.5',
}: {
  color?: string;
  className?: string;
}) {
  const { prefersReducedMotion } = useDeviceProfile();
  return (
    <motion.svg
      viewBox="0 0 220 14"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="none"
      style={{ transformOrigin: 'left center' }}
      initial={prefersReducedMotion ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.3 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
    >
      <path
        d="M4 9 Q55 3 112 8 T216 6"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </motion.svg>
  );
}
