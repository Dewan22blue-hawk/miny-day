import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Timer,
  X,
} from 'lucide-react';
import { PYTHON_CODE_LINES } from './pythonScriptData';
import {
  extractPlainLines,
  formatFrameNumber,
  formatLrcTimestamp,
  formatTimecode,
  getActiveCueIndex,
  hasLrcTimestamps,
  parseLrcLyrics,
} from './lrcParser';
import { useAudioPlayer, useAudioTime } from '../../context/AudioContext';

interface PythonCodePanelProps {
  stage: 1 | 2 | 3 | 4;
}

const CUSTOM_LRC_KEY = 'denny-rima-custom-lrc-v2';

// vscode-lyric-studio warm high-contrast palette (cycling vividly per token/word)
const TOKEN_COLORS = [
  '#fbbf24', // strGold
  '#2dd4bf', // teal
  '#fb7185', // danger / rose
  '#34d399', // strGreen
  '#f59e0b', // orange
  '#c4b5fd', // brViolet
  '#60a5fa', // obj / sky
];

const CURSOR_COLORS = ['#fbbf24', '#fb7185', '#2dd4bf', '#34d399', '#ff4d6d'];

function readCustomLrcMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CUSTOM_LRC_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function highlightPythonLine(code: string) {
  if (!code) return <span>&nbsp;</span>;
  if (code.trim().startsWith('#')) {
    return <span className="text-[#6b7280]">{code}</span>;
  }

  const parts = code.split(/(".*?"|\b(?:from|import|def|return|True)\b|\b\d+\b)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} className="text-[#fbbf24]">
          {part}
        </span>
      );
    }
    if (/^(from|import|def|return|True)$/.test(part)) {
      return (
        <span key={idx} className="text-[#fb7185] font-medium">
          {part}
        </span>
      );
    }
    if (/^\d+$/.test(part)) {
      return (
        <span key={idx} className="text-[#34d399]">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function PythonCodePanel({ stage }: PythonCodePanelProps) {
  const {
    currentTrack,
    isPlaying,
    duration,
    seekTo,
    togglePlay,
    nextTrack,
    prevTrack,
  } = useAudioPlayer();
  const { currentTime } = useAudioTime();

  const [tab, setTab] = useState<'lyrics' | 'script'>('lyrics');
  const [heightMode, setHeightMode] = useState<'compact' | 'expanded' | 'collapsed'>('compact');
  const [customLrcMap, setCustomLrcMap] = useState<Record<string, string>>(readCustomLrcMap);
  const [fetchedLrcMap, setFetchedLrcMap] = useState<Record<string, string>>({});
  const [editOpen, setEditOpen] = useState(false);
  const [draftLrc, setDraftLrc] = useState('');
  const [syncMode, setSyncMode] = useState(false);
  const [syncLines, setSyncLines] = useState<string[]>([]);
  const [syncCursor, setSyncCursor] = useState(0);
  const [syncResult, setSyncResult] = useState<string[]>([]);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const codeScrollRef = useRef<HTMLDivElement | null>(null);
  const lyricsScrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-load synced `.lrc` file placed alongside the MP3 in `/public/audio/<name>.lrc`
  useEffect(() => {
    const mp3Path = currentTrack.src;
    if (!mp3Path || fetchedLrcMap[currentTrack.id] !== undefined) return;
    const lrcUrl = encodeURI(mp3Path.replace(/\.mp3$/i, '.lrc'));
    let active = true;

    fetch(lrcUrl)
      .then((res) => (res.ok ? res.text() : ''))
      .then((txt) => {
        if (!active) return;
        const trimmed = txt.trim();
        if (trimmed && !trimmed.startsWith('<!doctype') && !trimmed.startsWith('<html')) {
          setFetchedLrcMap((prev) => ({ ...prev, [currentTrack.id]: trimmed }));
        } else {
          setFetchedLrcMap((prev) => ({ ...prev, [currentTrack.id]: '' }));
        }
      })
      .catch(() => {
        if (active) {
          setFetchedLrcMap((prev) => ({ ...prev, [currentTrack.id]: '' }));
        }
      });

    return () => {
      active = false;
    };
  }, [currentTrack.id, currentTrack.src, fetchedLrcMap]);

  const activeLrcSource =
    customLrcMap[currentTrack.id] ??
    (fetchedLrcMap[currentTrack.id] ? fetchedLrcMap[currentTrack.id] : undefined) ??
    currentTrack.lyricsLrc ??
    '';

  const isTimestamped = useMemo(() => hasLrcTimestamps(activeLrcSource), [activeLrcSource]);
  const cues = useMemo(() => parseLrcLyrics(activeLrcSource, duration), [activeLrcSource, duration]);
  const activeCueIdx = getActiveCueIndex(cues, currentTime);
  const activeCue = activeCueIdx >= 0 ? cues[activeCueIdx] : null;
  const nextCue = activeCueIdx >= 0 ? cues[activeCueIdx + 1] : null;
  const prevCue = activeCueIdx > 0 ? cues[activeCueIdx - 1] : null;

  // Before the first lyric timestamp starts (real song intro)
  const inIntro = Boolean(cues.length > 0 && currentTime < cues[0].time);

  // Kinetic per-word typing progress inside the active lyric line
  const cueSpan = useMemo(() => {
    if (!activeCue || inIntro) return 3.8;
    const rawSpan = nextCue ? nextCue.time - activeCue.time : 4.6;
    return Math.max(1.2, rawSpan * 0.86);
  }, [activeCue, nextCue, inIntro]);

  const lineProgress =
    activeCue && !inIntro
      ? Math.max(0, Math.min(1, (currentTime - activeCue.time) / cueSpan))
      : 0;

  const activeWords = useMemo(() => {
    if (!activeCue || inIntro) return [];
    return activeCue.text.split(/\s+/).filter(Boolean);
  }, [activeCue, inIntro]);

  const activeCursorColor = CURSOR_COLORS[Math.max(0, activeCueIdx) % CURSOR_COLORS.length];

  // Auto-scroll Python script tab when stage changes
  useEffect(() => {
    if (tab !== 'script') return;
    const el = codeScrollRef.current;
    if (!el) return;
    const firstActive = el.querySelector(`[data-stage="${stage}"]`) as HTMLElement | null;
    if (firstActive) {
      firstActive.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [stage, tab]);

  // Auto-scroll lyric cue list smoothly
  useEffect(() => {
    if (tab !== 'lyrics') return;
    const el = lyricsScrollRef.current;
    if (!el) return;
    const activeLine = el.querySelector(`[data-cue="${activeCueIdx}"]`) as HTMLElement | null;
    if (activeLine) {
      activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeCueIdx, tab]);

  const openEditor = () => {
    setDraftLrc(activeLrcSource);
    setSyncMode(false);
    setCopiedMsg(false);
    setEditOpen(true);
  };

  const startTapToSync = () => {
    const plain = extractPlainLines(draftLrc);
    if (plain.length === 0) return;
    setSyncLines(plain);
    setSyncCursor(0);
    setSyncResult([]);
    setSyncMode(true);
    seekTo(0);
    if (!isPlaying) togglePlay();
  };

  const markCurrentSyncLine = () => {
    if (!syncMode || syncCursor >= syncLines.length) return;
    const stamped = `${formatLrcTimestamp(currentTime)} ${syncLines[syncCursor]}`;
    const nextRes = [...syncResult, stamped];
    setSyncResult(nextRes);
    const nextIdx = syncCursor + 1;
    setSyncCursor(nextIdx);
    setDraftLrc(nextRes.join('\n'));
    if (nextIdx >= syncLines.length) {
      setSyncMode(false);
    }
  };

  useEffect(() => {
    if (!editOpen || !syncMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        markCurrentSyncLine();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const copyDraftLrc = () => {
    void navigator.clipboard?.writeText(draftLrc);
    setCopiedMsg(true);
    window.setTimeout(() => setCopiedMsg(false), 1800);
  };

  const saveCustomLrc = () => {
    const next = { ...customLrcMap, [currentTrack.id]: draftLrc };
    setCustomLrcMap(next);
    try {
      localStorage.setItem(CUSTOM_LRC_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setEditOpen(false);
  };

  const resetCustomLrc = () => {
    const next = { ...customLrcMap };
    delete next[currentTrack.id];
    setCustomLrcMap(next);
    try {
      localStorage.setItem(CUSTOM_LRC_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setDraftLrc(fetchedLrcMap[currentTrack.id] || currentTrack.lyricsLrc || '');
  };

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const heightClass =
    heightMode === 'collapsed'
      ? 'h-[48px]'
      : heightMode === 'expanded'
        ? 'h-[46dvh] md:h-[40dvh]'
        : 'h-[29dvh] md:h-[33dvh]';

  const trackSlug = currentTrack.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.ts';

  return (
    <>
      <div
        className={`relative z-20 flex flex-col border-t border-white/10 bg-[#000000] text-white transition-all duration-300 ${heightClass}`}
      >
        {/* Remotion-Style Clickable OLED Timeline Scrubber */}
        <button
          type="button"
          aria-label="Geser posisi waktu lagu"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            seekTo(ratio * (duration || 46));
          }}
          className="relative h-1.5 w-full shrink-0 bg-white/10 hover:h-2 transition-all cursor-pointer"
        >
          <span
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#d4a017] via-[#fb7185] to-[#2dd4bf]"
            style={{ width: `${progressPct}%` }}
          />
        </button>

        {/* Native VS Code Tab Bar */}
        <div className="flex h-[40px] shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#030406] px-2.5 sm:px-4">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                setTab('lyrics');
                if (heightMode === 'collapsed') setHeightMode('compact');
              }}
              className={`min-h-[32px] inline-flex items-center gap-1.5 rounded-t-md px-2.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                tab === 'lyrics'
                  ? 'bg-[#000000] text-[#fbbf24] border-t-2 border-t-[#fbbf24] border-x border-x-white/10'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <span className="text-[#3178c6] font-bold">TS</span>
              <span className="truncate max-w-[140px] sm:max-w-[200px]">{trackSlug}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('script');
                if (heightMode === 'collapsed') setHeightMode('compact');
              }}
              className={`min-h-[32px] rounded-t-md px-2.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                tab === 'script'
                  ? 'bg-[#000000] text-[#2dd4bf] border-t-2 border-t-[#2dd4bf] border-x border-x-white/10'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              love_letter.py
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {tab === 'lyrics' && (
              <>
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Lagu sebelumnya"
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-white/80"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d4a017]/20 text-[#fbbf24] hover:bg-[#d4a017]/30"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Lagu berikutnya"
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-white/80"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={openEditor}
                  aria-label="Tempel atau edit lirik .lrc"
                  className="flex h-8 items-center gap-1 rounded-lg border border-white/15 px-2 font-mono text-[10px] text-white/85 hover:bg-white/10"
                >
                  <Edit3 className="h-3 w-3" />
                  <span className="hidden sm:inline">Edit Lirik</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() =>
                setHeightMode((m) =>
                  m === 'compact' ? 'expanded' : m === 'expanded' ? 'collapsed' : 'compact',
                )
              }
              aria-label="Ubah tinggi panel kode"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-white"
            >
              {heightMode === 'expanded' ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Pure #000000 OLED Editor Body */}
        {heightMode !== 'collapsed' && (
          <>
            {tab === 'lyrics' ? (
              <div className="flex flex-1 min-h-0 flex-col bg-[#000000] md:flex-row">
                {/* LEFT / MAIN: Pure OLED Kinetic Multi-Color Syntax Stage */}
                <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-2 text-center">
                  {/* Previous faint line */}
                  {prevCue && !inIntro && (
                    <p className="mb-1 max-w-xl truncate font-mono text-[11px] text-white/25">
                      <span className="mr-2 text-[#6b7280]">{String(activeCueIdx).padStart(2, '0')}</span>
                      {prevCue.text}
                    </p>
                  )}

                  {/* Active Kinetic OLED Line with Multi-Color Token Glow & Caret Flare */}
                  {inIntro ? (
                    <div className="space-y-1">
                      <p className="font-mono text-xs sm:text-sm text-[#2dd4bf]">
                        // intro {currentTrack.title} - {currentTrack.artist}
                      </p>
                      <p className="font-mono text-[11px] text-white/50 tabular-nums">
                        vokal masuk di [{formatTimecode(cues[0]?.time ?? 0)}]
                      </p>
                    </div>
                  ) : activeCue ? (
                    <motion.div
                      key={`${currentTrack.id}-${activeCueIdx}`}
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="flex max-w-2xl flex-wrap items-baseline justify-center gap-x-2 gap-y-1 font-mono text-base sm:text-xl md:text-2xl font-bold leading-snug"
                    >
                      <span className="mr-1 select-none text-xs font-normal text-[#4b5563] tabular-nums">
                        {String(activeCueIdx + 1).padStart(2, '0')}
                      </span>
                      {activeWords.map((word, wIdx) => {
                        const wordStart = wIdx / Math.max(1, activeWords.length);
                        const wordEnd = (wIdx + 1) / Math.max(1, activeWords.length);
                        const wordPct = isPlaying
                          ? Math.max(0, Math.min(1, (lineProgress - wordStart) / (wordEnd - wordStart)))
                          : 1;
                        const isWordActive = wordPct > 0 && wordPct < 1;
                        const isWordDone = wordPct >= 1;

                        const typedLen = Math.ceil(word.length * wordPct);
                        const shown = isWordDone ? word : word.slice(0, typedLen);
                        const tokenColor = TOKEN_COLORS[(activeCueIdx + wIdx) % TOKEN_COLORS.length];

                        return (
                          <span
                            key={wIdx}
                            className="inline-flex items-baseline transition-transform duration-75"
                            style={{
                              transform: isWordActive ? 'translateY(-1.5px) scale(1.07)' : 'translateY(0) scale(1)',
                              color: isWordActive
                                ? '#FFFFFF'
                                : isWordDone
                                  ? tokenColor
                                  : 'rgba(255,255,255,0.14)',
                              textShadow: isWordActive
                                ? `0 0 18px ${tokenColor}, 0 0 34px ${activeCursorColor}`
                                : isWordDone
                                  ? `0 0 10px ${tokenColor}66`
                                  : 'none',
                            }}
                          >
                            {shown || '\u00A0'}
                            {isWordActive && (
                              <span
                                className="ml-0.5 inline-block h-[1em] w-[3px] align-middle"
                                style={{
                                  backgroundColor: activeCursorColor,
                                  boxShadow: `0 0 12px ${activeCursorColor}, 0 0 24px ${activeCursorColor}`,
                                }}
                              />
                            )}
                          </span>
                        );
                      })}
                    </motion.div>
                  ) : (
                    <p className="font-mono text-xs text-white/50">
                      {isPlaying ? 'Menunggu lirik...' : 'Tekan Play untuk memulai lirik kinetik OLED'}
                    </p>
                  )}

                  {/* Subtle Next Cue Preview */}
                  {nextCue && !inIntro && (
                    <p className="mt-1.5 max-w-xl truncate font-mono text-[11px] text-white/25">
                      <span className="mr-2 text-[#4b5563]">//</span>
                      {nextCue.text}
                    </p>
                  )}
                </div>

                {/* RIGHT (Desktop): Synced Timestamp Cue List */}
                <div
                  ref={lyricsScrollRef}
                  className="hidden md:block w-[40%] max-w-md overflow-y-auto border-l border-white/10 bg-[#030406] px-2.5 py-2 font-mono text-[11px] leading-6"
                >
                  {cues.map((cue, idx) => {
                    const isActive = idx === activeCueIdx && !inIntro;
                    return (
                      <button
                        key={`${cue.time}-${idx}`}
                        type="button"
                        data-cue={idx}
                        onClick={() => seekTo(cue.time)}
                        className={`flex w-full gap-2 rounded px-2 py-0.5 text-left transition-colors ${
                          isActive
                            ? 'bg-[#fbbf24]/15 text-[#fbbf24] font-semibold'
                            : idx < activeCueIdx && !inIntro
                              ? 'text-white/50 hover:bg-white/5'
                              : 'text-white/28 hover:bg-white/5'
                        }`}
                      >
                        <span className="shrink-0 text-[#2dd4bf]/80 tabular-nums">
                          {formatTimecode(cue.time)}
                        </span>
                        <span className="truncate">{cue.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                ref={codeScrollRef}
                className="flex-1 overflow-y-auto bg-[#030406] px-3 py-2.5 sm:px-4 font-mono text-[11px] sm:text-xs leading-6"
              >
                {PYTHON_CODE_LINES.map((line) => {
                  const isActive = line.stage === stage;
                  return (
                    <div
                      key={line.lineNo}
                      data-stage={line.stage}
                      className={`flex gap-3 rounded px-2 transition-colors ${
                        isActive ? 'bg-[#fb7185]/12 text-roseCode-ivory' : 'opacity-60'
                      }`}
                    >
                      <span className="w-6 shrink-0 select-none text-right text-[#4b5563]">
                        {line.lineNo}
                      </span>
                      <code className="whitespace-pre-wrap break-words">
                        {highlightPythonLine(line.code)}
                      </code>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Native VS Code Warm Gold Status Bar (vscode-lyric-studio signature!) */}
            <div className="flex h-[22px] shrink-0 items-center justify-between bg-[#d4a017] px-3 font-mono text-[10px] font-bold text-[#14110b]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">@DENNY.RIMA</span>
                <span className="truncate">
                  {currentTrack.title} - {currentTrack.artist}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 tabular-nums">
                <span className="hidden sm:inline">
                  {isTimestamped ? 'LRC SYNCED' : 'AUTO-EST'}
                </span>
                <span>
                  {formatTimecode(currentTime)} · f:{formatFrameNumber(currentTime)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Paste / Edit / Tap-to-Sync .lrc Lyrics Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit lirik .lrc untuk sinkronisasi lagu"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#030406] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-xs text-[#fbbf24]">
                  {syncMode ? 'Tap-to-Sync Mode Aktif' : 'Edit / Tempel Lirik (.lrc)'}
                </p>
                <h3 className="font-serif text-xl font-bold">{currentTrack.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSyncMode(false);
                  setEditOpen(false);
                }}
                aria-label="Tutup editor lirik"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {syncMode ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between font-mono text-xs text-white/65">
                  <span>
                    Baris {Math.min(syncCursor + 1, syncLines.length)} / {syncLines.length}
                  </span>
                  <span className="text-[#2dd4bf] tabular-nums">{formatLrcTimestamp(currentTime)}</span>
                </div>

                <div className="rounded-xl border border-[#fbbf24]/40 bg-[#000000] p-4 text-center">
                  <p className="text-[11px] font-mono text-[#fbbf24] mb-1">
                    Tekan Spasi / ketuk tombol saat baris ini mulai dinyanyikan:
                  </p>
                  <p className="font-mono text-base sm:text-lg font-bold text-white">
                    {syncLines[syncCursor] ?? 'Selesai!'}
                  </p>
                  {syncLines[syncCursor + 1] && (
                    <p className="mt-2 font-mono text-xs text-white/35">
                      berikutnya: {syncLines[syncCursor + 1]}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={markCurrentSyncLine}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#d4a017] px-4 py-3 text-sm font-bold text-black active:scale-[0.98]"
                  >
                    <Timer className="h-4 w-4" />
                    <span>Tandai Waktu Baris Ini (Spasi)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncMode(false)}
                    className="min-h-[48px] rounded-xl border border-white/15 px-4 py-2 text-xs text-white/75 hover:bg-white/10"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-3 text-xs text-white/65">
                  Status: <strong className="text-[#2dd4bf]">{isTimestamped ? 'Timestamp .lrc resmi aktif' : 'Belum bertimestamp'}</strong>.
                  Kamu tetap bisa edit manual atau gunakan <strong>Tap-to-Sync</strong>.
                </p>

                <textarea
                  value={draftLrc}
                  onChange={(e) => setDraftLrc(e.target.value)}
                  rows={8}
                  className="mt-3 w-full rounded-xl border border-white/15 bg-[#000000] p-3 font-mono text-xs leading-relaxed text-white focus:border-[#fbbf24] focus:outline-none"
                  placeholder="[00:00.00] Baris pertama lagu..."
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={startTapToSync}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#fb7185]/20 border border-[#fb7185]/45 px-3 py-2 text-xs font-semibold text-[#fb7185] hover:bg-[#fb7185]/30"
                    >
                      <Timer className="h-3.5 w-3.5" />
                      <span>Tap-to-Sync</span>
                    </button>
                    <button
                      type="button"
                      onClick={copyDraftLrc}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs text-white/75 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedMsg ? 'Disalin!' : 'Salin .lrc'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={resetCustomLrc}
                      className="min-h-[42px] rounded-xl border border-white/15 px-3 py-2 text-xs text-white/65 hover:text-white"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={saveCustomLrc}
                      className="min-h-[42px] rounded-xl bg-[#d4a017] px-4 py-2 text-xs font-bold text-black hover:opacity-90"
                    >
                      Simpan Lirik
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
