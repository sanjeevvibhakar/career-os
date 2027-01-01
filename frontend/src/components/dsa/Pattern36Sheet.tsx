import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  Lightbulb,
  Search,
  Sparkles,
  Target,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  DSA_36_PATTERNS,
  DSA_36_PHASES,
  buildQuickJavaAttempt,
  getPlanProgressForDate,
  getWeekDateRange,
  type DsaPatternPhaseId,
  type PatternProblemItem,
} from '../../data/dsa36PatternsData';
import type { DsaProblemSeed } from '../../data/dsaProblems';
import { useDsaStore } from '../../stores/dsaStore';
import { getLocalDateIso } from '../../utils/dateUtils';
import { soundService } from '../../services/soundService';

interface Pattern36SheetProps {
  solvedProblemIds: Set<number>;
  onLogProblem: (problem: DsaProblemSeed) => void;
}

const DIFF_STYLES: Record<DsaProblemSeed['difficulty'], string> = {
  EASY: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  MEDIUM: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  HARD: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const Pattern36Sheet: React.FC<Pattern36SheetProps> = ({
  solvedProblemIds,
  onLogProblem,
}) => {
  const { problems, attempts, planStartDate, setPlanStartDate, logAttempt } = useDsaStore();
  const todayStr = useMemo(() => getLocalDateIso(), []);

  const planSnapshot = useMemo(
    () => getPlanProgressForDate(todayStr, planStartDate),
    [todayStr, planStartDate]
  );

  const [selectedWeek, setSelectedWeek] = useState<number>(planSnapshot.weekNumber);
  const [selectedPhase, setSelectedPhase] = useState<DsaPatternPhaseId | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showJavaTemplate, setShowJavaTemplate] = useState(true);
  const [copiedWeek, setCopiedWeek] = useState<number | null>(null);

  const problemSeedMap = useMemo(() => {
    const map = new Map<number, DsaProblemSeed>();
    problems.forEach((p) => map.set(p.id, p));
    return map;
  }, [problems]);

  const latestMistakeByProblem = useMemo(() => {
    const map = new Map<number, string>();
    for (let i = attempts.length - 1; i >= 0; i--) {
      const a = attempts[i];
      if (!map.has(a.problemId) && a.mistake && a.mistake !== 'None') {
        map.set(a.problemId, a.mistake);
      }
    }
    return map;
  }, [attempts]);

  const overallStats = useMemo(() => {
    const uniqueIds = new Set<number>();
    let completedPatterns = 0;

    DSA_36_PATTERNS.forEach((w) => {
      w.problems.forEach((p) => uniqueIds.add(p.problemId));
      const allSolved = w.problems.every((p) => solvedProblemIds.has(p.problemId));
      if (allSolved) completedPatterns++;
    });

    let solvedUnique = 0;
    uniqueIds.forEach((id) => {
      if (solvedProblemIds.has(id)) solvedUnique++;
    });

    return {
      completedPatterns,
      totalPatterns: DSA_36_PATTERNS.length,
      solvedUnique,
      totalUnique: uniqueIds.size,
    };
  }, [solvedProblemIds]);

  const filteredWeeks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DSA_36_PATTERNS.filter((week) => {
      if (selectedPhase !== 'ALL' && week.phase !== selectedPhase) return false;
      if (!q) return true;
      return (
        week.title.toLowerCase().includes(q) ||
        week.subtitle.toLowerCase().includes(q) ||
        week.coreTrick.toLowerCase().includes(q) ||
        week.problems.some(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            String(p.leetcodeNumber).includes(q) ||
            p.trick.toLowerCase().includes(q)
        )
      );
    });
  }, [selectedPhase, searchQuery]);

  const activePattern = useMemo(
    () => DSA_36_PATTERNS.find((w) => w.weekNumber === selectedWeek) || DSA_36_PATTERNS[0],
    [selectedWeek]
  );

  const activeDateRange = useMemo(
    () => getWeekDateRange(activePattern.weekNumber, planStartDate),
    [activePattern.weekNumber, planStartDate]
  );

  const activeSolvedCount = useMemo(
    () => activePattern.problems.filter((p) => solvedProblemIds.has(p.problemId)).length,
    [activePattern, solvedProblemIds]
  );

  const handleOpenAttemptModal = (item: PatternProblemItem) => {
    const seed = problemSeedMap.get(item.problemId) || {
      id: item.problemId,
      topicId: 1,
      name: item.name,
      difficulty: item.difficulty,
      source: 'LEETCODE',
      sourceUrl: item.url,
      pattern: activePattern.title,
    };
    onLogProblem(seed);
  };

  const handleQuickMarkDone = (item: PatternProblemItem) => {
    logAttempt(
      item.problemId,
      buildQuickJavaAttempt(item, activePattern.title, activePattern.timeSpaceTarget)
    );
    soundService.playCheckSound();
  };

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(activePattern.javaTemplate);
      setCopiedWeek(activePattern.weekNumber);
      setTimeout(() => setCopiedWeek(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section className="space-y-4">
      {/* 1. TODAY'S ACTIVE MISSION & OVERALL 36-WEEK PROGRESS */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-950/50 via-[#0d1017] to-emerald-950/30 border border-purple-500/30 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold">
                <Sparkles size={12} />
                <span>
                  TODAY ({todayStr}) • WEEK {planSnapshot.weekNumber}/36 • DAY {planSnapshot.dayOfWeek}/7
                </span>
              </span>
              <span className="text-[11px] font-mono text-gray-400">
                {getWeekDateRange(planSnapshot.weekNumber, planStartDate).label}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-black text-white">
              Week {planSnapshot.weekNumber}: {planSnapshot.activeWeek.title}
            </h2>
            <p className="text-xs text-gray-300">
              <strong className="text-purple-300">{planSnapshot.dayFocusLabel}:</strong>{' '}
              {planSnapshot.dayActionSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono shrink-0">
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-gray-300">
              <Calendar size={12} className="text-purple-400" />
              <span className="text-[11px]">Start:</span>
              <input
                type="date"
                value={planStartDate}
                onChange={(e) => {
                  if (e.target.value) setPlanStartDate(e.target.value);
                }}
                className="bg-transparent text-white text-[11px] focus:outline-none cursor-pointer"
                aria-label="36-pattern plan start date"
              />
            </label>

            <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-gray-400">Patterns: </span>
              <strong className="text-emerald-400">
                {overallStats.completedPatterns}/{overallStats.totalPatterns}
              </strong>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-gray-400">Sheet Solved: </span>
              <strong className="text-white">
                {overallStats.solvedUnique}/{overallStats.totalUnique}
              </strong>
            </div>

            {selectedWeek !== planSnapshot.weekNumber && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPhase('ALL');
                  setSearchQuery('');
                  setSelectedWeek(planSnapshot.weekNumber);
                }}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer"
              >
                Jump to This Week →
              </button>
            )}
          </div>
        </div>

        {/* Today's Quick Action Pills */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-gray-400 uppercase">
            Today&apos;s Targets:
          </span>
          {planSnapshot.todaysProblems.map((prob) => {
            const isSolved = solvedProblemIds.has(prob.problemId);
            return (
              <div
                key={prob.problemId}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs ${
                  isSolved
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                    : 'bg-white/5 border-white/10 text-white'
                }`}
              >
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${DIFF_STYLES[prob.difficulty]}`}>
                  {prob.difficulty}
                </span>
                <span className="font-semibold">
                  #{prob.leetcodeNumber} {prob.name}
                </span>
                <a
                  href={prob.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-300 hover:text-blue-200 inline-flex items-center gap-0.5 font-mono text-[11px]"
                >
                  <span>Solve</span>
                  <ExternalLink size={10} />
                </a>
                {!isSolved ? (
                  <button
                    type="button"
                    onClick={() => handleQuickMarkDone(prob)}
                    className="px-1.5 py-0.5 rounded bg-emerald-600/80 hover:bg-emerald-500 text-white text-[10px] font-mono font-bold cursor-pointer"
                    title="Quick mark solved in Java FSRS"
                  >
                    ✓ Done
                  </button>
                ) : (
                  <CheckCircle2 size={13} className="text-emerald-400" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. PHASE FILTER CHIPS & SEARCH */}
      <div className="p-3 rounded-xl bg-[#0d1017] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedPhase('ALL')}
            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition-colors ${
              selectedPhase === 'ALL'
                ? 'bg-purple-600 text-white'
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            All 36 Weeks
          </button>
          {DSA_36_PHASES.map((phase) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => setSelectedPhase(phase.id)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                selectedPhase === phase.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
              title={`${phase.title} (${phase.weekRange})`}
            >
              {phase.shortLabel}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search size={13} className="absolute left-3 top-2.5 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pattern, trick, or #problem..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* 3. TWO-COLUMN MASTER SHEET: 36 WEEKS (LEFT) + PATTERN DEEP-DIVE & LADDER (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: 36-Pattern Sequence */}
        <div className="lg:col-span-4 space-y-1.5 max-h-[760px] overflow-y-auto pr-1">
          <div className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider mb-1">
            Weekly Pattern Sequence ({filteredWeeks.length} shown)
          </div>

          {filteredWeeks.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#0d1017] border border-white/10 text-xs text-gray-400 font-mono">
              No patterns match &quot;{searchQuery}&quot;.
            </div>
          ) : (
            filteredWeeks.map((week) => {
              const isSelected = week.weekNumber === activePattern.weekNumber;
              const isCurrentWeek = week.weekNumber === planSnapshot.weekNumber;
              const solvedCnt = week.problems.filter((p) => solvedProblemIds.has(p.problemId)).length;
              const totalCnt = week.problems.length;
              const isDone = solvedCnt === totalCnt;
              const range = getWeekDateRange(week.weekNumber, planStartDate);

              return (
                <button
                  key={week.weekNumber}
                  type="button"
                  onClick={() => setSelectedWeek(week.weekNumber)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-purple-950/45 border-purple-500 shadow-md text-white'
                      : isCurrentWeek
                      ? 'bg-emerald-950/20 border-emerald-500/35 text-gray-200 hover:border-emerald-400'
                      : 'bg-[#0d1017] border-white/5 hover:border-white/20 text-gray-300 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-[11px] flex items-center justify-center shrink-0 font-bold ${
                        isDone
                          ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                          : isSelected
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/5 text-gray-400'
                      }`}
                    >
                      W{week.weekNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate flex items-center gap-1.5">
                        <span className="truncate">{week.title}</span>
                      </div>
                      <div className="text-[10px] font-mono text-gray-400 flex items-center gap-1.5">
                        <span>{range.label}</span>
                        {isCurrentWeek && (
                          <span className="px-1 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                            NOW
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 font-bold ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : solvedCnt > 0
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-white/5 text-gray-400'
                    }`}
                  >
                    {solvedCnt}/{totalCnt}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Pattern Tricks, Java Template, Pitfalls & Easy->Medium->Hard Sheet */}
        <div className="lg:col-span-8 bg-[#0d1017] border border-white/10 rounded-2xl p-5 space-y-4">
          {/* Header */}
          <div className="pb-3 border-b border-white/10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                  Week {activePattern.weekNumber} of 36
                </span>
                <span className="text-gray-300">{activeDateRange.label}</span>
                <span className="text-gray-500">•</span>
                <span className="text-blue-300">{activePattern.phaseName}</span>
              </div>
              <span className="text-emerald-300 font-bold">
                {activeSolvedCount} / {activePattern.problems.length} Solved
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {activePattern.title}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">{activePattern.subtitle}</p>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-blue-300 self-start sm:self-center">
                {activePattern.timeSpaceTarget}
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                style={{
                  width: `${
                    activePattern.problems.length > 0
                      ? (activeSolvedCount / activePattern.problems.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Triggers + Core Trick Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/25 space-y-1.5">
              <div className="font-bold text-blue-300 flex items-center gap-1.5">
                <Target size={14} />
                <span>When to Spot This Pattern</span>
              </div>
              <ul className="space-y-1 text-gray-300 text-[11px] list-disc list-inside">
                {activePattern.whenToSpot.map((cue, idx) => (
                  <li key={idx}>{cue}</li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/25 space-y-1.5">
              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                <Lightbulb size={14} />
                <span>Core Trick &amp; Invariant</span>
              </div>
              <p className="text-gray-200 text-[11px] leading-relaxed">
                {activePattern.coreTrick}
              </p>
            </div>
          </div>

          {/* Java Pattern Template */}
          <div className="rounded-xl bg-black/50 border border-white/10 overflow-hidden">
            <div className="px-3.5 py-2 bg-white/[0.03] border-b border-white/5 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setShowJavaTemplate((prev) => !prev)}
                className="flex items-center gap-1.5 font-mono font-bold text-emerald-300 cursor-pointer"
              >
                <Code2 size={14} />
                <span>Java Pattern Template</span>
                {showJavaTemplate ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>

              <button
                type="button"
                onClick={handleCopyTemplate}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 text-[11px] font-mono cursor-pointer"
              >
                <Copy size={11} />
                <span>{copiedWeek === activePattern.weekNumber ? 'Copied!' : 'Copy Java'}</span>
              </button>
            </div>

            {showJavaTemplate && (
              <pre className="p-3.5 text-[11px] font-mono text-gray-200 overflow-x-auto leading-relaxed">
                <code>{activePattern.javaTemplate}</code>
              </pre>
            )}
          </div>

          {/* Tips & Watch Out For */}
          <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/25 space-y-1.5 text-xs">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <AlertTriangle size={14} />
              <span>Tips &amp; Common Pitfalls (Watch Out For)</span>
            </div>
            <ul className="space-y-1 text-gray-300 text-[11px] list-disc list-inside">
              {activePattern.tipsAndPitfalls.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Systematic Ladder: Easy -> Easy -> Medium -> Medium -> Hard */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white uppercase tracking-wider font-mono">
                Practice Ladder (Easy → Medium → Hard)
              </span>
              <span className="text-[11px] text-gray-400 font-mono">
                Click ✓ to log in FSRS &amp; Mistake Vault
              </span>
            </div>

            <div className="space-y-2">
              {activePattern.problems.map((item) => {
                const isSolved = solvedProblemIds.has(item.problemId);
                const isTodayProblem =
                  activePattern.weekNumber === planSnapshot.weekNumber &&
                  item.suggestedDay === planSnapshot.dayOfWeek;
                const mistakeNote = latestMistakeByProblem.get(item.problemId);

                return (
                  <div
                    key={item.problemId}
                    className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                      isSolved
                        ? 'bg-emerald-950/15 border-emerald-500/30'
                        : isTodayProblem
                        ? 'bg-purple-950/25 border-purple-500/40'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleOpenAttemptModal(item)}
                        className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isSolved
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'border-white/20 hover:border-purple-400 text-transparent hover:bg-white/5'
                        }`}
                        title={isSolved ? 'Solved — log re-attempt' : 'Log attempt & FSRS'}
                      >
                        <Check size={14} />
                      </button>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-gray-300">
                            Day {item.suggestedDay}
                          </span>
                          {isTodayProblem && (
                            <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[10px] font-mono font-bold">
                              TODAY
                            </span>
                          )}
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${
                              DIFF_STYLES[item.difficulty]
                            }`}
                          >
                            {item.difficulty}
                          </span>
                          <span className="font-bold text-white">
                            #{item.leetcodeNumber}. {item.name}
                          </span>
                        </div>

                        <div className="text-[11px] text-gray-300">
                          <strong className="text-purple-300">Trick: </strong>
                          <span>{item.trick}</span>
                        </div>

                        {mistakeNote && (
                          <div className="text-[10px] font-mono text-amber-300">
                            Mistake Vault: {mistakeNote}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleOpenAttemptModal(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 font-mono text-[11px] cursor-pointer"
                      >
                        {isSolved ? 'Re-Log' : 'Log Attempt'}
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <span>Solve</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
