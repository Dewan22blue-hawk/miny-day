import type { LyricCue } from '../../types/celebration';

const LRC_TIME_RE = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

/**
 * Parses standard `.lrc` lyrics (`[mm:ss.xx] line text`) into sorted `LyricCue[]`.
 * Also handles plain lines without timestamps by spacing them evenly every 4.2s.
 */
export function parseLrcLyrics(raw?: string): LyricCue[] {
  if (!raw || !raw.trim()) return [];

  const cues: LyricCue[] = [];
  const lines = raw.split(/\r?\n/);
  let hasAnyTimestamp = false;

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    const matches = Array.from(line.matchAll(LRC_TIME_RE));
    if (matches.length === 0) return;

    hasAnyTimestamp = true;
    const text = line.replace(LRC_TIME_RE, '').trim();
    if (!text) return;

    for (const m of matches) {
      const mins = Number(m[1]);
      const secs = Number(m[2]);
      const fracRaw = m[3] ?? '0';
      const frac = fracRaw.length === 1 ? Number(fracRaw) / 10 : fracRaw.length === 2 ? Number(fracRaw) / 100 : Number(fracRaw) / 1000;
      const time = mins * 60 + secs + frac;
      cues.push({ time, text });
    }
  });

  if (hasAnyTimestamp) {
    return cues.sort((a, b) => a.time - b.time);
  }

  // Fallback: plain lines without timestamps
  return lines
    .map((l) => l.trim())
    .filter(Boolean)
    .map((text, idx) => ({ time: idx * 4.2, text }));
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
