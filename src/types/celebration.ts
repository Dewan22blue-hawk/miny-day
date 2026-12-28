export type ModuleId = 'scrapbook' | 'python' | 'bouquet' | 'museum' | 'gallery';

export type MemoryChapter = 'birthday' | 'graduation' | 'anniversary';

export interface LyricCue {
  time: number;
  text: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  note: string;
  cassetteColor: string;
  fallbackChords: number[][];
  /**
   * Lirik berformat `.lrc` standar: `[mm:ss.xx] Baris lirik`.
   * Bisa diedit langsung di sini atau ditempel melalui tombol "Tempel Lirik" di #python.
   */
  lyricsLrc?: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  chapter: MemoryChapter;
  story: string;
  photoUrl: string;
  aspectRatio: '4/5' | '1/1' | '4/3' | '3/4';
  featured?: boolean;
  museumWing: MemoryChapter;
  museumSlot: number;
  accentTone: string;
}

export interface ScrapbookLetter {
  id: string;
  tag: string;
  heading: string;
  dateLabel: string;
  paragraphs: string[];
  signature: string;
}

export interface FlipbookSpread {
  id: string;
  pageNumber: number;
  chapter: MemoryChapter;
  chapterTag: string;
  dateBadge: string;
  subtitle: string;
  heading: string;
  paragraphs: string[];
  signature: string;
  primaryMemoryId: string;
  secondaryMemoryId?: string;
  polaroidCaption: string;
  polaroidDate: string;
  motif: 'cupcake' | 'grad' | 'heart';
}
