import { useState } from 'react';
import { CHAPTER_LABELS } from '../../data/memories';
import type { MemoryItem } from '../../types/celebration';
import { MemoryImage } from '../../components/common/MemoryImage';
import { useDeviceProfile } from '../../hooks/useDeviceProfile';

interface TiltPhotoCardProps {
  item: MemoryItem;
  onClick: () => void;
}

const ASPECT_CLASS: Record<MemoryItem['aspectRatio'], string> = {
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
  '4/3': 'aspect-[4/3]',
  '3/4': 'aspect-[3/4]',
};

export function TiltPhotoCard({ item, onClick }: TiltPhotoCardProps) {
  const { isTouch, prefersReducedMotion } = useDeviceProfile();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isTouch || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 8 });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="group mb-4 block w-full break-inside-avoid rounded-2xl border border-paper-border bg-paper p-2.5 text-left text-ink shadow-polaroid transition-transform duration-200 ease-out hover:shadow-polaroid-lift active:opacity-90"
    >
      <div className={`w-full overflow-hidden rounded-xl bg-paper-aged ${ASPECT_CLASS[item.aspectRatio]}`}>
        <MemoryImage
          item={item}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="px-1.5 pt-3 pb-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-crimson">
            {CHAPTER_LABELS[item.chapter]}
          </span>
          <span className="font-hand text-sm text-ink-muted">{item.date}</span>
        </div>
        <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold leading-snug text-ink">
          {item.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{item.story}</p>
      </div>
    </button>
  );
}
