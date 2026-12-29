import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Search,
  Clock,
} from 'lucide-react';
import type { LoadedDatasets } from '../data/stores';
import { RubyText } from '../ui/RubyText';
import { soundEngine } from '../core/soundEngine';
import {
  N3_GRAMMAR_PATTERNS,
  N4_GRAMMAR_PATTERNS,
  N5_GRAMMAR_PATTERNS,
  type GrammarPatternItem,
} from '../data/grammarPatterns';

interface GrammarViewProps {
  data: LoadedDatasets;
}

type GrammarDivision = 'particles' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
type ParticleSubSection = 'particles' | 'endings' | 'kosoado' | 'drills';

export function GrammarView({ data }: GrammarViewProps) {
  const [division, setDivision] = useState<GrammarDivision>('particles');
  const [section, setSection] = useState<ParticleSubSection>('particles');
  const [selectedParticleId, setSelectedParticleId] = useState(
    data.particles.particles[0]?.id ?? 'wa',
  );
  const [selectedEndingId, setSelectedEndingId] = useState(
    data.endings.endings[0]?.id ?? 'desu',
  );
  const [familyStateIdx, setFamilyStateIdx] = useState<Record<string, number>>({});
  const [drillIdx, setDrillIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });

  const [patternQuery, setPatternQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');

  useEffect(() => {
    setPatternQuery('');
    setSelectedGroup('ALL');
  }, [division]);

  const levelPatterns: GrammarPatternItem[] = useMemo(() => {
    if (division === 'N5') return N5_GRAMMAR_PATTERNS;
    if (division === 'N4') return N4_GRAMMAR_PATTERNS;
    if (division === 'N3') return N3_GRAMMAR_PATTERNS;
    return [];
  }, [division]);

  const groups = useMemo(() => {
    const seen = new Set<string>();
    for (const item of levelPatterns) seen.add(item.group);
    return Array.from(seen);
  }, [levelPatterns]);

  const filteredPatterns = useMemo(() => {
    const q = patternQuery.trim().toLowerCase();
    return levelPatterns.filter((item) => {
      if (selectedGroup !== 'ALL' && item.group !== selectedGroup) return false;
      if (!q) return true;
      return (
        item.pattern.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [levelPatterns, selectedGroup, patternQuery]);

  const drillQuestions = useMemo(() => {
    const allParticles = data.particles.particles.map((p) => p.kana);
    const items = [];
    for (const s of data.readit.sentences) {
      const pIndex = s.pieces.findIndex((pc) => Boolean(pc.p));
      if (pIndex === -1) continue;
      const target = s.pieces[pIndex].p!;
      if (!allParticles.includes(target)) continue;
      const distractors = allParticles
        .filter((k) => k !== target)
        .slice(0, 3);
      const options = [target, ...distractors].sort((a, b) =>
        a.localeCompare(b),
      );
      items.push({ sentence: s, blankIdx: pIndex, answer: target, options });
      if (items.length >= 25) break;
    }
    return items;
  }, [data.particles.particles, data.readit.sentences]);

  const activeDrill = drillQuestions[drillIdx % Math.max(1, drillQuestions.length)];

  const activeParticle =
    data.particles.particles.find((p) => p.id === selectedParticleId) ??
    data.particles.particles[0];
  const activeEnding =
    data.endings.endings.find((e) => e.id === selectedEndingId) ??
    data.endings.endings[0];

  return (
    <div className="space-y-6">
      {/* Top Division Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display italic text-3xl font-bold">
            Grammar &amp; Patterns
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Study JLPT N5–N3 grammar syllabi, particles, endings, and drills.
          </p>
        </div>

        {/* N5 / N4 / N3 / N2 / N1 / Particles Division Switcher */}
        <div className="inline-flex flex-wrap rounded-full border-2 border-[var(--hairline)] bg-[var(--surface)] p-1 gap-0.5">
          {(
            [
              { id: 'particles', label: 'Particles' },
              { id: 'N5', label: 'N5' },
              { id: 'N4', label: 'N4' },
              { id: 'N3', label: 'N3' },
              { id: 'N2', label: 'N2' },
              { id: 'N1', label: 'N1' },
            ] as const
          ).map((div) => (
            <button
              key={div.id}
              type="button"
              onClick={() => setDivision(div.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                division === div.id
                  ? 'bg-[var(--matcha)] text-white shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {div.label}
            </button>
          ))}
        </div>
      </div>

      {/* PARTICLES DIVISION (kept as-is) */}
      {division === 'particles' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 sm:inline-flex sm:rounded-full sm:border sm:border-[var(--hairline)] sm:bg-[var(--surface)] sm:p-1 sm:gap-0.5">
            {(
              [
                { id: 'particles', label: 'Particles' },
                { id: 'endings', label: 'Endings' },
                { id: 'kosoado', label: 'Kosoado' },
                { id: 'drills', label: 'Practice Drills' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold border sm:border-0 transition cursor-pointer ${
                  section === tab.id
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                    : 'border-[var(--hairline)] bg-[var(--surface)] sm:bg-transparent text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {section === 'particles' && activeParticle && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {data.particles.particles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedParticleId(p.id);
                      void soundEngine.playPaper();
                    }}
                    className={`px-4 py-2 rounded-2xl border text-left transition cursor-pointer ${
                      p.id === activeParticle.id
                        ? 'border-[var(--vermilion)] bg-[var(--vermilion)]/12'
                        : 'border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)]'
                    }`}
                  >
                    <span className="font-mincho text-xl font-bold mr-2">{p.kana}</span>
                    <span className="text-xs text-[var(--muted)]">{p.romaji}</span>
                  </button>
                ))}
              </div>

              <motion.div
                key={activeParticle.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-5"
              >
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                    {activeParticle.tag.en}
                  </div>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="font-mincho text-5xl font-bold">
                      {activeParticle.kana}
                    </span>
                    <span className="font-display text-xl font-bold">
                      {activeParticle.job.en}
                    </span>
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[var(--muted)]">
                  {activeParticle.story.en}
                </p>

                {activeParticle.hero && (
                  <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/70 p-5 space-y-2">
                    <RubyText pieces={activeParticle.hero.pieces} showGloss />
                    <div className="text-sm font-medium text-[var(--ink)]">
                      {activeParticle.hero.meaning.en}
                    </div>
                  </div>
                )}
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.particles.pairs.map((pair) => (
                  <div
                    key={pair.id}
                    className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--indigo)]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Contrast: {pair.particles.join(' vs ')}</span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">{pair.sub.en}</p>
                    <div className="space-y-3">
                      {pair.cards.map((card, i) => (
                        <div
                          key={i}
                          className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 p-3.5 space-y-1"
                        >
                          <RubyText pieces={card.pieces} />
                          <div className="text-sm font-semibold">{card.meaning.en}</div>
                          <div className="text-xs text-[var(--muted)]">
                            {card.caption.en}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'endings' && activeEnding && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {data.endings.endings.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setSelectedEndingId(e.id)}
                    className={`px-4 py-2 rounded-2xl border text-left transition cursor-pointer ${
                      e.id === activeEnding.id
                        ? 'border-[var(--indigo)] bg-[var(--indigo)]/12'
                        : 'border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)]'
                    }`}
                  >
                    <span className="font-klee text-lg font-bold mr-2">{e.end}</span>
                    <span className="text-xs text-[var(--muted)]">{e.job.en}</span>
                  </button>
                ))}
              </div>

              <div className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--indigo)]">
                    {activeEnding.tag.en} · {activeEnding.when} ·{' '}
                    {activeEnding.yes ? 'positive' : 'negative'}
                  </span>
                  <h2 className="font-mincho text-4xl font-bold mt-1">
                    {activeEnding.end}
                  </h2>
                </div>

                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {activeEnding.story.en}
                </p>

                <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/70 p-4 space-y-1.5">
                  <RubyText pieces={activeEnding.hero.pieces} showGloss />
                  <div className="text-sm font-medium">{activeEnding.hero.meaning.en}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.endings.families.map((fam) => {
                  const idx = familyStateIdx[fam.id] ?? 0;
                  const activeState = fam.states[idx] ?? fam.states[0];
                  const morphedPieces = fam.pieces.map((p) =>
                    p.end ? { ...p, end: activeState.end } : p,
                  );

                  return (
                    <div
                      key={fam.id}
                      className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3"
                    >
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                        {fam.label.en}
                      </div>
                      <RubyText pieces={morphedPieces} />
                      <div className="text-sm font-medium">
                        {activeState.meaning.en}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {fam.states.map((st, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() =>
                              setFamilyStateIdx((prev) => ({ ...prev, [fam.id]: sIdx }))
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                              sIdx === idx
                                ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                                : 'border-[var(--hairline)] bg-[var(--bg)]/60 text-[var(--muted)]'
                            }`}
                          >
                            {st.when} · {st.yes ? 'yes' : 'no'}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'kosoado' && (
            <div className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[var(--hairline)]">
                    <th className="p-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Category
                    </th>
                    {data.kosoado.columns.map((col) => (
                      <th key={col.start} className="p-4">
                        <span className="font-mincho text-lg font-bold mr-1.5">
                          {col.start}
                        </span>
                        <span className="text-xs text-[var(--muted)] font-normal">
                          {col.en}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.kosoado.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[var(--hairline)] last:border-b-0 hover:bg-[var(--bg)]/50"
                    >
                      <td className="p-4 align-top">
                        <div className="font-display text-sm font-bold">
                          {row.title.en}
                        </div>
                        <div className="text-xs text-[var(--muted)] mt-0.5">
                          {row.example.ja}
                        </div>
                      </td>
                      {row.words.map((w, i) => (
                        <td key={i} className="p-4 align-top">
                          <div>
                            <div className="font-klee text-base font-semibold">
                              {w.kana}
                            </div>
                            <div className="text-xs text-[var(--muted)]">{w.en}</div>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'drills' && activeDrill && (
            <div className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                  Particle Fill-in-the-Blank · #{(drillIdx % drillQuestions.length) + 1}
                </span>
                <span className="text-xs font-semibold text-[var(--muted)]">
                  Score: {drillScore.correct} / {drillScore.total}
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/70 p-5 space-y-3">
                <RubyText
                  pieces={activeDrill.sentence.pieces.map((pc, i) =>
                    i === activeDrill.blankIdx
                      ? { p: pickedOption ? activeDrill.answer : '？' }
                      : pc,
                  )}
                  showFurigana
                />
                <div className="text-sm font-medium text-[var(--muted)]">
                  {activeDrill.sentence.meaning.en}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeDrill.options.map((opt) => {
                  const isPicked = pickedOption === opt;
                  const isCorrect = opt === activeDrill.answer;
                  let cls =
                    'border-[var(--hairline)] bg-[var(--bg)]/60 hover:bg-[var(--elevated)]';
                  if (pickedOption) {
                    if (isCorrect) {
                      cls = 'border-[var(--matcha)] bg-[var(--matcha)]/15 text-[var(--matcha)]';
                    } else if (isPicked) {
                      cls = 'border-[var(--vermilion)] bg-[var(--vermilion)]/15 text-[var(--vermilion)]';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(pickedOption)}
                      onClick={() => {
                        setPickedOption(opt);
                        setDrillScore((s) => ({
                          correct: s.correct + (opt === activeDrill.answer ? 1 : 0),
                          total: s.total + 1,
                        }));
                      }}
                      className={`py-3.5 px-4 rounded-2xl border font-mincho text-2xl font-bold transition cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {pickedOption && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--hairline)]">
                  <div className="flex items-center gap-2 text-sm">
                    {pickedOption === activeDrill.answer ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[var(--matcha)]" />
                        <span className="font-semibold text-[var(--matcha)]">Correct!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-[var(--vermilion)]" />
                        <span className="font-semibold text-[var(--vermilion)]">
                          Answer: {activeDrill.answer}
                        </span>
                      </>
                    )}
                    <span className="text-[var(--muted)]">
                      —{' '}
                      {data.particles.particles.find((p) => p.kana === activeDrill.answer)?.job.en ??
                        ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPickedOption(null);
                      setDrillIdx((i) => i + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ink)] text-[var(--bg)] text-xs font-semibold cursor-pointer"
                  >
                    Next Sentence
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* N5 / N4 / N3 SYLLABUS PATTERNS */}
      {(division === 'N5' || division === 'N4' || division === 'N3') && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={patternQuery}
                onChange={(e) => setPatternQuery(e.target.value)}
                placeholder={`Search ${division} patterns or meanings...`}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--hairline)] bg-[var(--bg)]/70 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--matcha)]/40"
              />
            </div>
            <div className="text-xs font-semibold text-[var(--muted)] shrink-0 px-2">
              {filteredPatterns.length} patterns
            </div>
          </div>

          {/* Lesson / Category Filter: Dropdown on mobile, Pills on sm+ */}
          <div className="sm:hidden">
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              aria-label="Filter grammar by lesson or topic"
              className="w-full rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)] outline-none focus:border-[var(--matcha)]"
            >
              <option value="ALL">All ({levelPatterns.length})</option>
              {groups.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGroup('ALL')}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                selectedGroup === 'ALL'
                  ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                  : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              All ({levelPatterns.length})
            </button>
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setSelectedGroup(grp)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  selectedGroup === grp
                    ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                    : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          {/* Pattern List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPatterns.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  #{idx + 1} · {item.group}
                </div>
                <div className="font-mincho text-lg font-bold leading-snug">
                  {item.pattern}
                </div>
                <div className="text-sm text-[var(--muted)]">
                  {item.meaning}
                </div>
                {item.example && (
                  <div className="pt-2 border-t border-[var(--hairline)] space-y-0.5">
                    <div className="font-klee text-sm font-medium">
                      {item.example.ja}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {item.example.en}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* N2 / N1 COMING SOON */}
      {(division === 'N2' || division === 'N1') && (
        <div className="rounded-3xl border-2 border-dashed border-[var(--hairline)] bg-[var(--surface)] p-12 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-[var(--elevated)] text-[var(--matcha)] flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="font-display italic text-2xl font-bold">
            JLPT {division} Grammar — Coming Soon
          </h2>
          <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
            The {division} grammar pattern syllabus is being prepared. In the meantime, explore N5, N4, N3, and Particles!
          </p>
        </div>
      )}
    </div>
  );
}
