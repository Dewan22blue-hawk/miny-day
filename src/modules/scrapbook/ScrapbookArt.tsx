export function WaxSealHeart({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#D6323F" />
          <stop offset="65%" stopColor="#9E1B24" />
          <stop offset="100%" stopColor="#6B0F17" />
        </radialGradient>
      </defs>
      <path
        d="M40 5 C50 4 60 8 67 16 C74 23 76 34 74 44 C72 56 64 67 52 72 C41 77 27 75 18 67 C9 59 5 46 7 34 C9 22 18 11 29 7 C33 5 36 5 40 5 Z"
        fill="url(#waxGrad)"
        stroke="#630D14"
        strokeWidth="2"
      />
      <circle cx="40" cy="40" r="26" fill="none" stroke="#E8C574" strokeOpacity="0.45" strokeWidth="1.5" />
      <path
        d="M40 54 C28 45 24 37 29 31 C33 27 38 29 40 33 C42 29 47 27 51 31 C56 37 52 45 40 54 Z"
        fill="#FAF6F0"
        fillOpacity="0.92"
      />
    </svg>
  );
}

export function VintageCameraArt({ className = 'w-28 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 110" className={className} aria-hidden="true">
      <rect x="24" y="18" width="28" height="12" rx="4" fill="#EFE7DC" stroke="#2B2625" strokeWidth="2.5" />
      <rect x="92" y="20" width="22" height="10" rx="3" fill="#E8C574" stroke="#2B2625" strokeWidth="2.5" />
      <rect x="12" y="28" width="116" height="72" rx="14" fill="#FAF6F0" stroke="#2B2625" strokeWidth="2.8" />
      <rect x="14" y="42" width="112" height="12" fill="#9E1B24" fillOpacity="0.16" />
      <circle cx="70" cy="65" r="23" fill="#2B2625" />
      <circle cx="70" cy="65" r="17" fill="#FAF6F0" />
      <circle cx="70" cy="65" r="12" fill="#3D3635" />
      <circle cx="66" cy="60" r="3.5" fill="#FAF6F0" fillOpacity="0.85" />
      <rect x="24" y="36" width="16" height="9" rx="3" fill="#2B2625" />
      <circle cx="108" cy="41" r="4.5" fill="#9E1B24" />
    </svg>
  );
}

export function RoseBouquetArt({ className = 'w-28 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 150" className={className} aria-hidden="true">
      <path d="M34 78 L65 140 L96 78 Z" fill="#F2E9DC" stroke="#2B2625" strokeWidth="2.4" />
      <path d="M46 78 L65 140 L84 78" fill="#FAF6F0" stroke="#2B2625" strokeWidth="2" />
      <ellipse cx="42" cy="70" rx="15" ry="9" transform="rotate(-32 42 70)" fill="#3F6E53" stroke="#2B2625" strokeWidth="2" />
      <ellipse cx="88" cy="70" rx="15" ry="9" transform="rotate(32 88 70)" fill="#3F6E53" stroke="#2B2625" strokeWidth="2" />
      <circle cx="65" cy="48" r="19" fill="#B8232E" stroke="#2B2625" strokeWidth="2.2" />
      <path d="M57 48 C57 42 73 42 73 48 C73 55 59 55 61 48 C63 45 68 46 67 50" fill="none" stroke="#FAF6F0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="44" cy="60" r="15" fill="#9E1B24" stroke="#2B2625" strokeWidth="2.2" />
      <circle cx="86" cy="60" r="15" fill="#9E1B24" stroke="#2B2625" strokeWidth="2.2" />
      <path d="M56 106 Q65 98 74 106 Q65 114 56 106 Z" fill="#E8C574" stroke="#2B2625" strokeWidth="2" />
    </svg>
  );
}

export function Cupcake22Art({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 84" className={className} aria-hidden="true">
      <path d="M22 48 L28 74 H56 L62 48 Z" fill="#D4A351" stroke="#2B2625" strokeWidth="2.2" />
      <line x1="34" y1="48" x2="36" y2="74" stroke="#8A621B" strokeWidth="1.5" />
      <line x1="50" y1="48" x2="48" y2="74" stroke="#8A621B" strokeWidth="1.5" />
      <path
        d="M19 48 C18 36 28 31 35 33 C38 25 48 25 51 33 C59 31 66 37 65 48 Z"
        fill="#FAF6F0"
        stroke="#2B2625"
        strokeWidth="2.2"
      />
      <rect x="34" y="16" width="5" height="14" rx="2" fill="#9E1B24" />
      <rect x="45" y="16" width="5" height="14" rx="2" fill="#9E1B24" />
      <path d="M36.5 8 C39 11 39 14 36.5 16 C34 14 34 11 36.5 8 Z" fill="#E8C574" />
      <path d="M47.5 8 C50 11 50 14 47.5 16 C45 14 45 11 47.5 8 Z" fill="#E8C574" />
    </svg>
  );
}

export function NursingGradBadgeArt({ className = 'w-20 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 80" className={className} aria-hidden="true">
      <path d="M55 12 L96 28 L55 44 L14 28 Z" fill="#2B2625" stroke="#2B2625" strokeWidth="2" />
      <path d="M30 35 V51 C30 60 80 60 80 51 V35" fill="#3C3533" stroke="#2B2625" strokeWidth="2" />
      <line x1="90" y1="30" x2="90" y2="57" stroke="#D4A351" strokeWidth="3" />
      <circle cx="90" cy="60" r="4.5" fill="#D4A351" />
      <path
        d="M22 68 H40 L46 60 L53 74 L60 63 L65 68 H86"
        fill="none"
        stroke="#9E1B24"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RibbonBowArt({ className = 'w-16 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 60" className={className} aria-hidden="true">
      <path d="M45 28 C28 10 10 16 14 32 C17 42 32 39 45 30 Z" fill="#B8232E" stroke="#FAF6F0" strokeWidth="2" />
      <path d="M45 28 C62 10 80 16 76 32 C73 42 58 39 45 30 Z" fill="#B8232E" stroke="#FAF6F0" strokeWidth="2" />
      <path d="M41 32 L28 54 L39 49 L45 34 Z" fill="#9E1B24" stroke="#FAF6F0" strokeWidth="1.6" />
      <path d="M49 32 L62 54 L51 49 L45 34 Z" fill="#9E1B24" stroke="#FAF6F0" strokeWidth="1.6" />
      <circle cx="45" cy="30" r="6" fill="#E8C574" stroke="#2B2625" strokeWidth="1.8" />
    </svg>
  );
}

export function TeddyStickerArt({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="28" cy="28" r="11" fill="#C48F5E" stroke="#2B2625" strokeWidth="2.2" />
      <circle cx="68" cy="28" r="11" fill="#C48F5E" stroke="#2B2625" strokeWidth="2.2" />
      <circle cx="28" cy="28" r="5" fill="#E8C5A0" />
      <circle cx="68" cy="28" r="5" fill="#E8C5A0" />
      <ellipse cx="48" cy="68" rx="22" ry="18" fill="#C48F5E" stroke="#2B2625" strokeWidth="2.2" />
      <circle cx="48" cy="42" r="21" fill="#D29E6E" stroke="#2B2625" strokeWidth="2.2" />
      <ellipse cx="48" cy="48" rx="9" ry="7" fill="#FAF6F0" />
      <circle cx="40" cy="39" r="2.6" fill="#2B2625" />
      <circle cx="56" cy="39" r="2.6" fill="#2B2625" />
      <ellipse cx="48" cy="45" rx="3.2" ry="2.2" fill="#2B2625" />
      <path d="M48 63 C42 58 38 62 41 67 C43 70 48 73 48 73 C48 73 53 70 55 67 C58 62 54 58 48 63 Z" fill="#9E1B24" />
    </svg>
  );
}

export function StarSticker({ className = 'w-7 h-7', fill = '#E8C574' }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path
        d="M18 3 L22 13 L33 14 L24.5 21 L27 32 L18 26 L9 32 L11.5 21 L3 14 L14 13 Z"
        fill={fill}
        stroke="#2B2625"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WashiTapeStrip({
  className = 'w-28 h-6',
  variant = 'gold',
}: {
  className?: string;
  variant?: 'gold' | 'crimson';
}) {
  const fill = variant === 'gold' ? '#E8C574' : '#C94B57';
  const stripe = variant === 'gold' ? '#D4A351' : '#9E1B24';
  return (
    <svg viewBox="0 0 120 26" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path
        d="M4 2 L116 2 L119 6 L115 11 L119 16 L115 21 L118 24 L3 24 L6 19 L2 14 L6 9 L2 5 Z"
        fill={fill}
        fillOpacity="0.68"
      />
      <line x1="12" y1="8" x2="108" y2="8" stroke={stripe} strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="6 6" />
      <line x1="12" y1="18" x2="108" y2="18" stroke={stripe} strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 8" />
    </svg>
  );
}

export function PostmarkStamp({
  className = 'w-28 h-16',
  topText = '06 JAN · 22ND',
  bottomText = 'DENARA POST',
  tone = 'crimson',
}: {
  className?: string;
  topText?: string;
  bottomText?: string;
  tone?: 'crimson' | 'gold';
}) {
  const stroke = tone === 'crimson' ? '#9E1B24' : '#8A621B';
  return (
    <svg viewBox="0 0 150 84" className={className} aria-hidden="true">
      <g stroke={stroke} fill="none" strokeOpacity="0.68">
        <circle cx="42" cy="42" r="32" strokeWidth="1.8" />
        <circle cx="42" cy="42" r="25" strokeWidth="1" strokeDasharray="3 2.5" />
        <path d="M78 24 Q94 17 110 24 T144 24" strokeWidth="1.5" />
        <path d="M78 36 Q94 29 110 36 T144 36" strokeWidth="1.5" />
        <path d="M78 48 Q94 41 110 48 T144 48" strokeWidth="1.5" />
        <path d="M78 60 Q94 53 110 60 T144 60" strokeWidth="1.5" />
      </g>
      <text
        x="42"
        y="37"
        textAnchor="middle"
        fill={stroke}
        fillOpacity="0.78"
        fontSize="7.2"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="700"
      >
        {topText}
      </text>
      <line x1="22" y1="42" x2="62" y2="42" stroke={stroke} strokeOpacity="0.45" strokeWidth="1" />
      <text
        x="42"
        y="52"
        textAnchor="middle"
        fill={stroke}
        fillOpacity="0.78"
        fontSize="6.6"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="700"
      >
        {bottomText}
      </text>
    </svg>
  );
}

export function PhotoCornerMount({
  className = 'w-7 h-7',
  position = 'tl',
}: {
  className?: string;
  position?: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotateMap = { tl: 0, tr: 90, br: 180, bl: 270 };
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      style={{ transform: `rotate(${rotateMap[position]}deg)` }}
      aria-hidden="true"
    >
      <path d="M2 2 L30 2 L2 30 Z" fill="#D4A351" fillOpacity="0.88" stroke="#8A621B" strokeWidth="1.2" />
      <path d="M5 5 L22 5 L5 22 Z" fill="#E8C574" fillOpacity="0.65" />
    </svg>
  );
}

export function FloralBouquetCorner({
  className = 'w-24 h-24',
  flipX = false,
  flipY = false,
}: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;
  return (
    <svg
      viewBox="0 0 110 110"
      className={className}
      style={{ transform: `scale(${scaleX}, ${scaleY})` }}
      aria-hidden="true"
    >
      {/* Botanical Eucalyptus & Gold Stems */}
      <path d="M12 96 C14 54 34 22 96 12" fill="none" stroke="#3F6E53" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="44" cy="24" rx="12" ry="5.5" transform="rotate(-24 44 24)" fill="#3F6E53" stroke="#2B2625" strokeWidth="1.2" />
      <ellipse cx="70" cy="17" rx="10" ry="4.5" transform="rotate(-12 70 17)" fill="#4D8062" stroke="#2B2625" strokeWidth="1.2" />
      <ellipse cx="22" cy="54" rx="12" ry="5.5" transform="rotate(-68 22 54)" fill="#3F6E53" stroke="#2B2625" strokeWidth="1.2" />
      <ellipse cx="16" cy="78" rx="9" ry="4.2" transform="rotate(-78 16 78)" fill="#4D8062" stroke="#2B2625" strokeWidth="1.2" />

      {/* Crimson & Blush Roses */}
      <circle cx="24" cy="26" r="14" fill="#9E1B24" stroke="#2B2625" strokeWidth="1.6" />
      <path d="M18 26 C18 21 30 21 30 26 C30 31 20 31 21 26 C22 24 26 24 26 27" fill="none" stroke="#FAF6F0" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="43" cy="37" r="9.5" fill="#C94B57" stroke="#2B2625" strokeWidth="1.4" />
      <path d="M39 37 C39 34 47 34 47 37 C47 40 40 40 41 37" fill="none" stroke="#FAF6F0" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="31" cy="48" r="8" fill="#E8C574" stroke="#8A621B" strokeWidth="1.2" />

      {/* Baby's Breath Cream Dots */}
      <circle cx="56" cy="28" r="2.8" fill="#FAF6F0" stroke="#D4A351" strokeWidth="0.9" />
      <circle cx="62" cy="24" r="2.2" fill="#FAF6F0" stroke="#D4A351" strokeWidth="0.9" />
      <circle cx="29" cy="64" r="2.6" fill="#FAF6F0" stroke="#D4A351" strokeWidth="0.9" />
      <circle cx="84" cy="14" r="2.4" fill="#E8C574" />
    </svg>
  );
}

export function BirthdayBuntingArt({ className = 'w-full h-10' }: { className?: string }) {
  const flags = [
    { x: 18, color: '#9E1B24' },
    { x: 64, color: '#E8C574' },
    { x: 110, color: '#FAF6F0' },
    { x: 156, color: '#B8232E' },
    { x: 202, color: '#D4A351' },
    { x: 248, color: '#9E1B24' },
    { x: 294, color: '#FAF6F0' },
    { x: 340, color: '#E8C574' },
  ];
  return (
    <svg viewBox="0 0 380 46" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d="M4 6 Q190 22 376 6" fill="none" stroke="#D4A351" strokeWidth="1.8" />
      {flags.map((f, idx) => (
        <polygon
          key={idx}
          points={`${f.x},${11 + Math.sin((idx + 0.5) * 0.4) * 4} ${f.x + 28},${11 + Math.sin((idx + 1) * 0.4) * 4} ${f.x + 14},${36 + Math.sin((idx + 0.7) * 0.4) * 4}`}
          fill={f.color}
          stroke="#2B2625"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function LaurelWreathCorner({
  className = 'w-20 h-20',
  flipX = false,
}: {
  className?: string;
  flipX?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={className}
      style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <path d="M16 82 C16 46 38 20 82 14" fill="none" stroke="#C99A45" strokeWidth="2.2" strokeLinecap="round" />
      {[
        { cx: 22, cy: 66, rot: -55 },
        { cx: 28, cy: 50, rot: -45 },
        { cx: 38, cy: 36, rot: -32 },
        { cx: 52, cy: 25, rot: -18 },
        { cx: 68, cy: 19, rot: -8 },
      ].map((leaf, i) => (
        <ellipse
          key={i}
          cx={leaf.cx}
          cy={leaf.cy}
          rx="9"
          ry="4"
          transform={`rotate(${leaf.rot} ${leaf.cx} ${leaf.cy})`}
          fill={i % 2 === 0 ? '#E8C574' : '#D4A351'}
          stroke="#8A621B"
          strokeWidth="1"
        />
      ))}
      {/* Mini Graduation Cap Accent */}
      <path d="M22 22 L38 16 L54 22 L38 28 Z" fill="#2B2625" />
      <line x1="51" y1="23" x2="51" y2="33" stroke="#E8C574" strokeWidth="1.8" />
      <circle cx="51" cy="34.5" r="2" fill="#E8C574" />
    </svg>
  );
}

export function RosePetalSvg({
  className = 'w-4 h-4',
  color = '#C94B57',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2 C17 5 21 11 18 17 C16 21 11 22 7 19 C3 16 4 9 8 5 C9.5 3.5 10.8 2.6 12 2 Z"
        fill={color}
      />
    </svg>
  );
}

export function HandDrawnUnderline({
  className = 'w-48 h-3',
  color = '#D4A351',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 220 14" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path
        d="M4 9 Q55 3 112 8 T216 6"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
    </svg>
  );
}
