import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Edit3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { PYTHON_CODE_LINES } from './pythonScriptData';
import {
  formatFrameNumber,
  formatTimecode,
  getActiveCueIndex,
  parseLrcLyrics,
} from './lrcParser';
import { useAudioPlayer } from '../../context/AudioContext';

interface PythonCodePanelProps {
  stage: 1 | 2 | 3 | 4;
}

const CUSTOM_LRC_KEY = 'denny-rima-custom-lrc-v1';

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
    return <span className="text-roseCode-muted/85">{code}</span>;
  }

  const parts = code.split(/(".*?"|\b(?:from|import|def|return|True)\b|\b\d+\b)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} className="text-gold-light">
          {part}
        </span>
      );
    }
    if (/^(from|import|def|return|True)$/.test(part)) {
      return (
        <span key={idx} className="text-roseCode font-medium">
          {part}
        </span>
      );
    }
    if (/^\d+$/.test(part)) {
      return (
        <span key={idx} className="text-emerald-300">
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
    currentTime,
    duration,
    seekTo,
    togglePlay,
    nextTrack,
    prevTrack,
  } = useAudioPlayer();

  const [tab, setTab] = useState<'lyrics' | 'script'>('lyrics');
  const [heightMode, setHeightMode] = useState<'compact' | 'expanded' | 'collapsed'>('compact');
  const [customLrcMap, setCustomLrcMap] = useState<Record<string, string>>(readCustomLrcMap);
  const [editOpen, setEditOpen] = useState(false);
  const [draftLrc, setDraftLrc] = useState('');

  const codeScrollRef = useRef<HTMLDivElement | null>(null);
  const lyricsScrollRef = useRef<HTMLDivElement | null>(null);

  const activeLrcSource = customLrcMap[currentTrack.id] ?? currentTrack.lyricsLrc ?? '';
  const cues = useMemo(() => parseLrcLyrics(activeLrcSource), [activeLrcSource]);
  const activeCueIdx = getActiveCueIndex(cues, currentTime);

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

  // Auto-scroll Remotion live lyric line as track plays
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
    setEditOpen(true);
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
    setDraftLrc(currentTrack.lyricsLrc ?? '');
  };

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const heightClass =
    heightMode === 'collapsed'
      ? 'h-[48px]'
      : heightMode === 'expanded'
        ? 'h-[44dvh] md:h-[38dvh]'
        : 'h-[26dvh] md:h-[31dvh]';

  return (
    <>
      <div
        className={`relative z-20 flex flex-col border-t border-obsidian-border bg-[#0A0A10] text-roseCode-ivory transition-all duration-300 ${heightClass}`}
      >
        {/* Remotion-Style Clickable Timeline Scrubber Bar */}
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
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-roseCode to-gold-light"
            style={{ width: `${progressPct}%` }}
          />
        </button>

        {/* Compact Code Editor Tab Bar */}
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-obsidian-border px-2.5 sm:px-4">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                setTab('lyrics');
                if (heightMode === 'collapsed') setHeightMode('compact');
              }}
              className={`min-h-[34px] rounded-lg px-2.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                tab === 'lyrics'
                  ? 'bg-roseCode/20 text-roseCode border border-roseCode/40'
                  : 'text-roseCode-muted hover:text-roseCode-ivory'
              }`}
            >
              lyrics_sync.py
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('script');
                if (heightMode === 'collapsed') setHeightMode('compact');
              }}
              className={`min-h-[34px] rounded-lg px-2.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                tab === 'script'
                  ? 'bg-gold-light/20 text-gold-light border border-gold-light/40'
                  : 'text-roseCode-muted hover:text-roseCode-ivory'
              }`}
            >
              love_letter.py
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Remotion Timecode & Frame Readout */}
            <span className="hidden sm:inline font-mono text-[10px] text-roseCode-muted tabular-nums">
              {formatTimecode(currentTime)} · f:{formatFrameNumber(currentTime)}
            </span>

            {tab === 'lyrics' && (
              <>
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Lagu sebelumnya"
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-roseCode-ivory"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-roseCode/20 text-roseCode hover:bg-roseCode/30"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Lagu berikutnya"
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-roseCode-ivory"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={openEditor}
                  aria-label="Tempel atau edit lirik .lrc"
                  className="flex h-8 items-center gap-1 rounded-lg border border-white/15 px-2 font-mono text-[10px] text-roseCode-ivory hover:bg-white/10"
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
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 text-roseCode-ivory"
            >
              {heightMode === 'expanded' ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Editor Content */}
        {heightMode !== 'collapsed' && (
          <>
            {tab === 'lyrics' ? (
              <div
                ref={lyricsScrollRef}
                className="flex-1 overflow-y-auto px-3 py-2.5 sm:px-4 font-mono text-[11px] sm:text-xs leading-6"
              >
                <div className="mb-1 flex gap-3 px-2 text-roseCode-muted/80">
                  <span className="w-6 shrink-0 text-right select-none">1</span>
                  <code>
                    # Track: <span className="text-gold-light">&quot;{currentTrack.title}&quot;</span> - {currentTrack.artist}
                    {!isPlaying && ' (tekan Play untuk mulai ketik live)'}
                  </code>
                </div>

                {cues.map((cue, idx) => {
                  const isActive = idx === activeCueIdx;
                  const isPast = idx < activeCueIdx;
                  const nextTime = cues[idx + 1]?.time ?? cue.time + 4.5;
                  const lineSpan = Math.max(1.2, (nextTime - cue.time) * 0.78);
                  const typedChars = isActive
                    ? isPlaying
                      ? Math.min(
                          cue.text.length,
                          Math.max(1, Math.floor(((currentTime - cue.time) / lineSpan) * cue.text.length)),
                        )
                      : cue.text.length
                    : cue.text.length;

                  const visibleText = isActive
                    ? cue.text.slice(0, typedChars)
                    : isPast
                      ? cue.text
                      : cue.text;

                  return (
                    <button
                      key={`${cue.time}-${idx}`}
                      type="button"
                      data-cue={idx}
                      onClick={() => seekTo(cue.time)}
                      className={`flex w-full gap-3 rounded px-2 py-0.5 text-left transition-colors ${
                        isActive
                          ? 'bg-roseCode/15 text-roseCode-ivory'
                          : isPast
                            ? 'text-roseCode-ivory/65 hover:bg-white/5'
                            : 'text-roseCode-muted/45 hover:bg-white/5'
                      }`}
                    >
                      <span className="w-6 shrink-0 select-none text-right text-roseCode-muted/60">
                        {idx + 2}
                      </span>
                      <code className="whitespace-pre-wrap break-words flex-1">
                        <span className="text-roseCode/85">[{formatTimecode(cue.time)}]</span>{' '}
                        <span className={isActive ? 'text-gold-light font-semibold' : ''}>
                          &quot;{visibleText}
                          {isActive && isPlaying && typedChars < cue.text.length && (
                            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-roseCode align-middle" />
                          )}
                          &quot;
                        </span>
                      </code>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                ref={codeScrollRef}
                className="flex-1 overflow-y-auto px-3 py-2.5 sm:px-4 font-mono text-[11px] sm:text-xs leading-6"
              >
                {PYTHON_CODE_LINES.map((line) => {
                  const isActive = line.stage === stage;
                  return (
                    <div
                      key={line.lineNo}
                      data-stage={line.stage}
                      className={`flex gap-3 rounded px-2 transition-colors ${
                        isActive ? 'bg-roseCode/12 text-roseCode-ivory' : 'opacity-60'
                      }`}
                    >
                      <span className="w-6 shrink-0 select-none text-right text-roseCode-muted/70">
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
          </>
        )}
      </div>

      {/* Paste / Edit .lrc Lyrics Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit lirik .lrc untuk sinkronisasi lagu"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-obsidian-border bg-obsidian-panel p-5 text-roseCode-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-obsidian-border pb-3">
              <div>
                <p className="font-mono text-xs text-roseCode">Edit / Tempel Lirik (.lrc)</p>
                <h3 className="font-serif text-xl font-bold">{currentTrack.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Tutup editor lirik"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs text-roseCode-muted">
              Tempel lirik format <code className="text-gold-light">[mm:ss.xx] Baris lirik</code> agar
              diketik live sesuai detik lagu MP3 kamu. Tersimpan otomatis di browser ini.
            </p>

            <textarea
              value={draftLrc}
              onChange={(e) => setDraftLrc(e.target.value)}
              rows={9}
              className="mt-3 w-full rounded-xl border border-obsidian-border bg-obsidian p-3 font-mono text-xs leading-relaxed text-roseCode-ivory focus:border-roseCode focus:outline-none"
              placeholder="[00:00.00] Baris pertama lagu..."
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={resetCustomLrc}
                className="min-h-[42px] rounded-xl border border-white/15 px-3.5 py-2 text-xs text-roseCode-muted hover:text-roseCode-ivory"
              >
                Reset Default
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="min-h-[42px] rounded-xl border border-white/15 px-4 py-2 text-xs font-medium hover:bg-white/10"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={saveCustomLrc}
                  className="min-h-[42px] rounded-xl bg-roseCode px-4 py-2 text-xs font-bold text-obsidian hover:opacity-90"
                >
                  Simpan Lirik
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
