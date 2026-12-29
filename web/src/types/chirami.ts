export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface KanjiStoryStep {
  strokes: number[];
  part: string;
  en?: string;
  fr?: string;
}

export interface KanjiStory {
  kind?: string;
  steps?: KanjiStoryStep[];
  meaning?: Record<string, string>;
  line?: Record<string, string>;
}

export interface KanjiWord {
  w: string;
  kana: string;
  en?: string[];
  fr?: string[];
}

export interface KanjiEntry {
  c: string;
  level: JlptLevel;
  on: string[];
  kun: string[];
  meanings: Record<string, string[]>;
  strokeCount: number;
  freq?: number;
  grade?: number;
  paths: string[];
  starts: [number, number][];
  word?: KanjiWord;
  reading?: string;
  parts: string[];
  story?: KanjiStory;
}

export interface KanjiDataset {
  version: number;
  kanji: KanjiEntry[];
  parts: Record<string, { family?: boolean }>;
}

export interface KanaEntry {
  id: string;
  c: string;
  romaji: string;
  set: 'hiragana' | 'katakana';
  paths: string[];
  starts: [number, number][];
  story?: Record<string, string>;
}

export type GradeRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCard {
  id: string; // character, e.g. '日'
  reps: number;
  intervalDays: number;
  ease: number;
  dueAt: number; // epoch ms
  lastReviewedAt: number;
  nextQuizAt?: number; // epoch ms for Review Kanjis 1-day cooldown
  lapses: number;
}

export interface UserProgress {
  version: 1;
  cards: Record<string, SrsCard>;
  streakDays: number;
  lastStudyDay: string | null; // YYYY-MM-DD local
  totalStrokesDrawn: number;
}

export type LocString = Record<string, string>;

export interface SentencePiece {
  w?: string;
  p?: string;
  x?: string;
  end?: string;
  tail?: string;
  family?: string;
  gloss?: LocString;
}

export interface ParticleEntry {
  id: string;
  kana: string;
  romaji: string;
  written?: string;
  picture?: string;
  job: LocString;
  tag: LocString;
  story: LocString;
  said?: LocString;
  hero?: {
    pieces: SentencePiece[];
    meaning: LocString;
  };
  examples?: {
    pieces: SentencePiece[];
    meaning: LocString;
  }[];
}

export interface ParticlePair {
  id: string;
  particles: string[];
  sub: LocString;
  cards: {
    particle: string;
    pieces: SentencePiece[];
    meaning: LocString;
    caption: LocString;
  }[];
}

export interface ParticlesLessonData {
  version: number;
  order: string[];
  particles: ParticleEntry[];
  pairs: ParticlePair[];
}

export interface EndingEntry {
  id: string;
  end: string;
  romaji: string;
  said: string;
  when: string;
  yes: boolean;
  job: LocString;
  tag: LocString;
  hero: {
    pieces: SentencePiece[];
    meaning: LocString;
  };
  story: LocString;
}

export interface EndingFamily {
  id: string;
  title: LocString;
  label: LocString;
  pieces: SentencePiece[];
  states: {
    when: string;
    yes: boolean;
    end: string;
    meaning: LocString;
  }[];
}

export interface EndingsLessonData {
  version: number;
  order: string[];
  endings: EndingEntry[];
  families: EndingFamily[];
}

export interface KosoadoRow {
  id: string;
  title: LocString;
  words: ({ kana: string } & LocString)[];
  note: LocString;
  example: { ja: string } & LocString;
}

export interface KosoadoLessonData {
  version: number;
  columns: ({ start: string } & LocString)[];
  rows: KosoadoRow[];
}

export interface ReadItSentence {
  id: string;
  text: string;
  pieces: SentencePiece[];
  meaning: LocString;
  kanji: string[];
  needs?: {
    particles?: string[];
    endings?: string[];
  };
}

export interface ReadItStop {
  id: string;
  level: JlptLevel;
  number: number;
  kanji: string[];
  sentences: string[];
}

export interface ReadItData {
  version: number;
  stops: ReadItStop[];
  sentences: ReadItSentence[];
}

