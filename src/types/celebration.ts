export type ModuleId = 'scrapbook' | 'python' | 'bouquet' | 'museum' | 'gallery';

export type MemoryChapter = 'birthday' | 'graduation' | 'anniversary';

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  note: string;
  cassetteColor: string;
  fallbackChords: number[][];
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
