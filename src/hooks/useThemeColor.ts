import { useEffect } from 'react';
import type { ModuleId } from '../types/celebration';

const MODULE_THEME_COLORS: Record<ModuleId, string> = {
  scrapbook: '#9E1B24',
  python: '#050507',
  bouquet: '#050507',
  museum: '#F6F1EA',
  gallery: '#9E1B24',
};

export function useThemeColor(activeModule: ModuleId) {
  useEffect(() => {
    const color = MODULE_THEME_COLORS[activeModule];
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', color);
    document.body.style.backgroundColor = color;
  }, [activeModule]);
}
