import { useEffect, useMemo, useRef, useState } from 'react';
import { createKeepsakePlaceholder } from '../../data/memories';
import type { MemoryItem } from '../../types/celebration';

interface MemoryImageProps {
  item: MemoryItem;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function MemoryImage({ item, className = '', loading = 'eager' }: MemoryImageProps) {
  const fallbackSrc = useMemo(() => createKeepsakePlaceholder(item), [item]);
  const encodedUrl = useMemo(() => encodeURI(item.photoUrl), [item.photoUrl]);
  const [src, setSrc] = useState(encodedUrl);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setSrc(encodedUrl);
  }, [encodedUrl]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={`${item.title} (${item.date})`}
      loading={loading}
      decoding="async"
      onError={() => {
        if (src !== fallbackSrc) {
          setSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
}
