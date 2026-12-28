import type { LyricCue } from '../../types/celebration';

const LRC_TIME_RE = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
const INVISIBLE_CHARS_RE = /[\u200B-\u200F\u202A-\u202E\uFEFF]/g;

export function cleanLyricLine(line: string): string {
  return line.replace(INVISIBLE_CHARS_RE, '').trim();
}

/**
 * Parses standard `.lrc` lyrics (`[mm:ss.xx] line text`) into sorted `LyricCue[]`.
 * Also handles plain lyrics without timestamps by spacing them gracefully across `totalDuration`.
 */
export function parseLrcLyrics(raw?: string, totalDuration = 0): LyricCue[] {
  if (!raw || !raw.trim()) return [];

  const cues: LyricCue[] = [];
  const lines = raw.split(/\r?\n/);
  let hasAnyTimestamp = false;

  lines.forEach((rawLine) => {
    const line = cleanLyricLine(rawLine);
    if (!line) return;

    const matches = Array.from(line.matchAll(LRC_TIME_RE));
    if (matches.length === 0) return;

    hasAnyTimestamp = true;
    const text = cleanLyricLine(line.replace(LRC_TIME_RE, ''));
    if (!text) return;

    for (const m of matches) {
      const mins = Number(m[1]);
      const secs = Number(m[2]);
      const fracRaw = m[3] ?? '0';
      const frac =
        fracRaw.length === 1
          ? Number(fracRaw) / 10
          : fracRaw.length === 2
            ? Number(fracRaw) / 100
            : Number(fracRaw) / 1000;
      const time = mins * 60 + secs + frac;
      cues.push({ time, text });
    }
  });

  if (hasAnyTimestamp) {
    return cues.sort((a, b) => a.time - b.time);
  }

  // Fallback for plain text lyrics without [mm:ss.xx] timestamps:
  // Distribute across the actual MP3 duration (leaving a short intro & outro cushion).
  const plainLines = lines.map(cleanLyricLine).filter(Boolean);
  if (plainLines.length === 0) return [];

  const hasValidDuration = Number.isFinite(totalDuration) && totalDuration > 25;
  const introOffset = hasValidDuration ? Math.min(12, totalDuration * 0.06) : 0;
  const usableSpan = hasValidDuration
    ? Math.max(plainLines.length * 2.5, totalDuration * 0.84)
    : plainLines.length * 4.4;
  const step = usableSpan / plainLines.length;

  return plainLines.map((text, idx) => ({
    time: introOffset + idx * step,
    text,
  }));
}

export function extractPlainLines(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => cleanLyricLine(line.replace(LRC_TIME_RE, '')))
    .filter(Boolean);
}

export function hasLrcTimestamps(raw?: string): boolean {
  if (!raw) return false;
  return /\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/.test(raw);
}

export function formatLrcTimestamp(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const hundredths = Math.floor((safe % 1) * 100);
  return `[${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}]`;
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatFrameNumber(seconds: number, fps = 30): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  return String(Math.floor(safe * fps)).padStart(3, '0');
}

export function getActiveCueIndex(cues: LyricCue[], currentTime: number): number {
  if (cues.length === 0) return -1;
  let active = 0;
  for (let i = 0; i < cues.length; i++) {
    if (currentTime >= cues[i].time) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}
