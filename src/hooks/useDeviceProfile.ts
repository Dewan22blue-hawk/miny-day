import { useEffect, useState } from 'react';

export interface DeviceProfile {
  isMobile: boolean;
  isIOS: boolean;
  isTouch: boolean;
  prefersReducedMotion: boolean;
  dpr: [number, number];
}

function readProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isIOS: false,
      isTouch: false,
      prefersReducedMotion: false,
      dpr: [1, 2],
    };
  }

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isMobile = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const maxDpr = isIOS ? 1.5 : isMobile ? 1.5 : 2;

  return {
    isMobile,
    isIOS,
    isTouch,
    prefersReducedMotion,
    dpr: [1, maxDpr],
  };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(readProfile);

  useEffect(() => {
    const update = () => setProfile(readProfile());
    window.addEventListener('resize', update, { passive: true });
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mq.removeEventListener('change', update);
    };
  }, []);

  return profile;
}
