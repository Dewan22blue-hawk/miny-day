import { useEffect, useMemo, useRef } from 'react';
import { BOUQUET_THEMES, BOUQUET_WORD, type BouquetThemeId } from './glyphAtlas';

interface BouquetCodeDrawerProps {
  visible: boolean;
  themeId: BouquetThemeId;
  timelineSec: number;
}

function buildBouquetPythonLines(activeCodeKey: string): string[] {
  return [
    '# Easy Buyer / Personal Config Variables',
    'RECIPIENT_NAME = "for Rima"         # displayed on hanging gift tag',
    'MILESTONE      = "22nd Bday, Rima Maharani, S.Kep. & Anniversary 06 Jan"',
    'OPENING_TEXT   = "Real flowers die. These don\'t."',
    'CLOSING_TEXT   = "Yours, forever."',
    `ACCENT_THEME   = "${activeCodeKey}"             # supports "pink", "red", "white"`,
    '',
    '# Video & Exact 68/32 Vertical Layout',
    'HANDLE      = "@denny.for.rima"',
    'DURATION    = 15.0',
    'TOP_H       = int(round(HEIGHT * 0.68))  # pure #050507 3D stage',
    'BOT_H       = HEIGHT - TOP_H             # bottom 32% terminal/code panel',
    '',
    '# Perspective Camera (Macro Pullback -> Full 9-Rose Dome)',
    'CAM_MACRO_Z = 215.0',
    'CAM_FULL_Z  = 555.0',
    'FOCAL       = 1025.0',
    '',
    '# Accent Theme Palettes ("pink" default, plus "red" and "white")',
    'THEMES = {',
    '    "pink": {',
    '        "shadow":  np.array([138.0,   0.0,  56.0], dtype=np.float32),  # #8A0038 velvet magenta',
    '        "core":    np.array([255.0,  30.0, 112.0], dtype=np.float32),  # #FF1E70 rich neon rose',
    '        "mid":     np.array([255.0, 126.0, 179.0], dtype=np.float32),  # #FF7EB3 soft blush pink',
    '        "outer":   np.array([255.0, 209.0, 227.0], dtype=np.float32),  # #FFD1E3 pale sakura rim',
    '        "aura":    np.array([255.0,  36.0, 120.0], dtype=np.float32),  # vibrant silky radial',
    '        "wrap_hi": np.array([240.0, 220.0, 214.0], dtype=np.float32),',
    '        "wrap_lo": np.array([192.0, 150.0, 150.0], dtype=np.float32),',
    '        "heart":   (255, 42, 120),',
    '    },',
    '    "red": {',
    '        "shadow":  np.array([ 76.0,   4.0,  18.0], dtype=np.float32),',
    '        "core":    np.array([210.0,  14.0,  40.0], dtype=np.float32),',
    '        "mid":     np.array([244.0,  52.0,  84.0], dtype=np.float32),',
    '        "outer":   np.array([255.0, 160.0, 182.0], dtype=np.float32),',
    '        "aura":    np.array([220.0,  24.0,  62.0], dtype=np.float32),',
    '        "wrap_hi": np.array([236.0, 232.0, 218.0], dtype=np.float32),',
    '        "wrap_lo": np.array([180.0, 168.0, 152.0], dtype=np.float32),',
    '        "heart":   (240, 38, 74),',
    '    },',
    '    "white": {',
    '        "shadow":  np.array([124.0, 114.0, 122.0], dtype=np.float32),',
    '        "core":    np.array([224.0, 210.0, 218.0], dtype=np.float32),',
    '        "mid":     np.array([240.0, 238.0, 242.0], dtype=np.float32),',
    '        "outer":   np.array([255.0, 253.0, 252.0], dtype=np.float32),',
    '        "aura":    np.array([230.0, 218.0, 223.0], dtype=np.float32),',
    '        "wrap_hi": np.array([230.0, 222.0, 214.0], dtype=np.float32),',
    '        "wrap_lo": np.array([178.0, 162.0, 156.0], dtype=np.float32),',
    '        "heart":   (246, 224, 234),',
    '    },',
    '}',
    '',
    'THEME        = THEMES.get(ACCENT_THEME.lower(), THEMES["pink"])',
    'RIBBON_CREAM = np.array([255.0, 243.0, 232.0], dtype=np.float32)  # #FFF3E8 soft cream',
    'RIBBON_SHADE = np.array([180.0, 160.0, 150.0], dtype=np.float32)  # warm silk fold shadow',
    'SPARKLE_WARM = np.array([255.0, 244.0, 240.0], dtype=np.float32)  # subtle warm sparkle',
    'STEM_DARK    = np.array([ 45.0,  90.0,  67.0], dtype=np.float32)  # #2D5A43 emerald-sage',
    'STEM_LIGHT   = np.array([ 76.0, 140.0, 104.0], dtype=np.float32)  # #4C8C68 lighter leaf',
    '',
    '# Micro-ASCII Character Vocabulary for Rima Maharani, S.Kep.',
    `SURFACE_CHARS = list("${BOUQUET_WORD}")`,
    'ROSE_COUNT    = 9  # 1 hero rose + 8 sequential blooming roses',
    'bloom_forever(recipient="Ns. Rima Maharani, S.Kep.", tokens=SURFACE_CHARS)',
  ];
}

function renderHighlightedLine(code: string) {
  if (!code) return <span>&nbsp;</span>;
  const commentIdx = code.indexOf('#');
  const mainPart = commentIdx >= 0 ? code.slice(0, commentIdx) : code;
  const commentPart = commentIdx >= 0 ? code.slice(commentIdx) : '';

  const tokens = mainPart.split(/(".*?"|\b\d+(?:\.\d+)?\b)/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith('"') && tok.endsWith('"')) {
          return (
            <span key={i} className="text-[#E6C5A8]">
              {tok}
            </span>
          );
        }
        if (/^\d+(?:\.\d+)?$/.test(tok)) {
          return (
            <span key={i} className="text-[#C8A2B8]">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-[#9E9AA8]">
            {tok}
          </span>
        );
      })}
      {commentPart && <span className="text-[#565362]">{commentPart}</span>}
    </>
  );
}

export function BouquetCodeDrawer({ visible, themeId, timelineSec }: BouquetCodeDrawerProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const palette = BOUQUET_THEMES[themeId];
  const lines = useMemo(() => buildBouquetPythonLines(palette.codeKey), [palette.codeKey]);

  // Smooth auto-scroll synchronized to the 0s..15s bloom timeline (matching the video!)
  useEffect(() => {
    if (!visible) return;
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const progress = Math.min(1, Math.max(0, timelineSec / 14.5));
    el.scrollTop = maxScroll * progress;
  }, [timelineSec, visible]);

  if (!visible) return null;

  return (
    <aside
      aria-label="Panel kode live buket ASCII 3D"
      className="relative z-10 flex h-[30%] w-full shrink-0 flex-col border-t border-white/10 bg-[#040406] lg:h-full lg:w-[34%] lg:border-l lg:border-t-0"
    >
      <div
        ref={scrollRef}
        className="no-scrollbar flex-1 overflow-y-auto px-3 py-2.5 sm:px-5 font-mono text-[10px] sm:text-[11px] leading-[1.55] select-text"
      >
        {lines.map((line, idx) => (
          <div key={idx} className="flex gap-3">
            <span className="w-6 shrink-0 select-none text-right text-[#454252]">
              {idx + 30}
            </span>
            <code className="whitespace-pre">{renderHighlightedLine(line)}</code>
          </div>
        ))}
      </div>
    </aside>
  );
}
