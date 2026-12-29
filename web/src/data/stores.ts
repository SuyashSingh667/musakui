import type {
  EndingsLessonData,
  JlptLevel,
  KanaEntry,
  KanjiDataset,
  KanjiEntry,
  KosoadoLessonData,
  ParticlesLessonData,
  ReadItData,
} from '../types/chirami';

export interface LoadedDatasets {
  kanji: KanjiEntry[];
  kanjiByChar: Map<string, KanjiEntry>;
  kanjiByLevel: Record<JlptLevel, KanjiEntry[]>;
  parts: Record<string, { family?: boolean }>;
  kana: KanaEntry[];
  kanaByChar: Map<string, KanaEntry>;
  particles: ParticlesLessonData;
  endings: EndingsLessonData;
  kosoado: KosoadoLessonData;
  readit: ReadItData;
}

let cachedPromise: Promise<LoadedDatasets> | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url}: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export function loadDatasets(): Promise<LoadedDatasets> {
  if (cachedPromise) return cachedPromise;

  const base = import.meta.env.BASE_URL;
  cachedPromise = Promise.all([
    fetchJson<KanjiDataset>(`${base}assets/data/kanji.json`),
    fetchJson<{ version: number; kana: KanaEntry[] }>(`${base}assets/data/kana.json`),
    fetchJson<ParticlesLessonData>(`${base}assets/data/particles_lesson.json`),
    fetchJson<EndingsLessonData>(`${base}assets/data/endings_lesson.json`),
    fetchJson<KosoadoLessonData>(`${base}assets/data/kosoado_lesson.json`),
    fetchJson<ReadItData>(`${base}assets/data/readit_sentences.json`),
  ]).then(([kanjiData, kanaData, particles, endings, kosoado, readit]) => {
    const kanjiByChar = new Map<string, KanjiEntry>();
    const kanjiByLevel: Record<JlptLevel, KanjiEntry[]> = {
      N5: [],
      N4: [],
      N3: [],
      N2: [],
      N1: [],
    };

    for (const entry of kanjiData.kanji) {
      kanjiByChar.set(entry.c, entry);
      if (kanjiByLevel[entry.level]) {
        kanjiByLevel[entry.level].push(entry);
      }
    }

    const kanaByChar = new Map<string, KanaEntry>();
    for (const k of kanaData.kana) {
      kanaByChar.set(k.c, k);
    }

    return {
      kanji: kanjiData.kanji,
      kanjiByChar,
      kanjiByLevel,
      parts: kanjiData.parts,
      kana: kanaData.kana,
      kanaByChar,
      particles,
      endings,
      kosoado,
      readit,
    };
  });

  return cachedPromise;
}

export function searchKanji(
  kanjiList: KanjiEntry[],
  query: string,
  levelFilter: JlptLevel | 'ALL' = 'ALL',
  limit?: number,
): KanjiEntry[] {
  const q = query.trim().toLowerCase();
  const results: KanjiEntry[] = [];

  for (const item of kanjiList) {
    if (levelFilter !== 'ALL' && item.level !== levelFilter) continue;

    if (!q) {
      results.push(item);
    } else {
      const meanings = item.meanings.en ?? [];
      const matchesChar = item.c === q;
      const matchesMeaning = meanings.some((m) => m.toLowerCase().includes(q));
      const matchesOn = item.on.some((r) => r.toLowerCase().includes(q));
      const matchesKun = item.kun.some((r) => r.toLowerCase().includes(q));
      const matchesPart = item.parts.some((p) => p === q);

      if (matchesChar || matchesMeaning || matchesOn || matchesKun || matchesPart) {
        results.push(item);
      }
    }

    if (limit !== undefined && results.length >= limit) break;
  }

  return results;
}
