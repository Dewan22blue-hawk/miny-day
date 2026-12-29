import { useEffect, useMemo, useState } from 'react';
import { createKeepsakePlaceholder } from '../../data/memories';
import type { MemoryItem } from '../../types/celebration';

interface MemoryImageProps {
  item: MemoryItem;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function MemoryImage({ item, className = '', loading = 'lazy' }: MemoryImageProps) {
  const fallbackSrc = useMemo(() => createKeepsakePlaceholder(item), [item]);
  const encodedUrl = useMemo(() => encodeURI(item.photoUrl), [item.photoUrl]);
  const [src, setSrc] = useState(encodedUrl);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSrc(encodedUrl);
    setLoaded(false);
  }, [encodedUrl]);

  return (
    <img
      src={src}
      alt={`${item.title} (${item.date})`}
      loading={loading}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (src !== fallbackSrc) {
          setSrc(fallbackSrc);
        }
        setLoaded(true);
      }}
      className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
