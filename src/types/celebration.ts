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

export type AlbumId =
  | 'highlights'
  | 'denny-rima'
  | 'bogor'
  | 'heritage'
  | 'kenangan-tutupan'
  | 'watukarung'
  | 'ogel-rima'
  | 'rima-cilik'
  | 'selfie';

export interface AlbumPhoto {
  id: string;
  title: string;
  date: string;
  chapter: MemoryChapter;
  story: string;
  url: string;
  thumb: string;
  width: number;
  height: number;
  aspectRatio: '4/5' | '1/1' | '4/3' | '3/4';
  albumId: AlbumId;
}

export interface AlbumCollection {
  id: Exclude<AlbumId, 'highlights'>;
  title: string;
  subtitle: string;
  chapter: MemoryChapter;
  accentTone: string;
  videoUrl: string | null;
  photos: AlbumPhoto[];
}

export interface GlowUpPair {
  id: string;
  title: string;
  caption: string;
  beforeLabel: string;
  afterLabel: string;
  beforeUrl: string;
  afterUrl: string;
}
