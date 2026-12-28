import { useRef, useState } from 'react';

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
}

const MAX_RADIUS = 38;

export function VirtualJoystick({ joystickRef }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    joystickRef.current.x = dx / MAX_RADIUS;
    joystickRef.current.y = dy / MAX_RADIUS;
  };

  const reset = () => {
    activePointerId.current = null;
    setKnob({ x: 0, y: 0 });
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick virtual untuk berjalan di Museum Galeri Demany"
      onPointerDown={(e) => {
        e.stopPropagation();
        activePointerId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.stopPropagation();
        reset();
      }}
      onPointerCancel={reset}
      className="relative flex h-28 w-28 touch-none select-none items-center justify-center rounded-full border-2 border-museum-ink/25 bg-museum-wall/75 shadow-lg backdrop-blur-sm"
    >
      <div className="pointer-events-none h-12 w-12 rounded-full border border-museum-ink/15" />
      <div
        style={{ transform: `translate3d(${knob.x}px, ${knob.y}px, 0)` }}
        className="pointer-events-none absolute h-12 w-12 rounded-full border-2 border-paper bg-crimson shadow-md"
      />
    </div>
  );
}
