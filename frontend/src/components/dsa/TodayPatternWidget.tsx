import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  buildQuickJavaAttempt,
  getPlanProgressForDate,
  getWeekDateRange,
  type PatternProblemItem,
} from '../../data/dsa36PatternsData';
import { useDsaStore } from '../../stores/dsaStore';
import { getLocalDateIso } from '../../utils/dateUtils';
import { soundService } from '../../services/soundService';

export const TodayPatternWidget: React.FC = () => {
  const { attempts, planStartDate, logAttempt } = useDsaStore();
  const [showTrickDetails, setShowTrickDetails] = useState(false);

  const todayStr = useMemo(() => getLocalDateIso(), []);
  const snapshot = useMemo(
    () => getPlanProgressForDate(todayStr, planStartDate),
    [todayStr, planStartDate]
  );

  const solvedIds = useMemo(
    () => new Set(attempts.map((a) => a.problemId)),
    [attempts]
  );

  const weekSolvedCount = useMemo(
    () => snapshot.activeWeek.problems.filter((p) => solvedIds.has(p.problemId)).length,
    [snapshot.activeWeek, solvedIds]
  );

  const dateRange = useMemo(
    () => getWeekDateRange(snapshot.weekNumber, planStartDate),
    [snapshot.weekNumber, planStartDate]
  );

  // Show today's scheduled problems, plus if all of today's are done, show the next unsolved problem in this week
  const displayProblems = useMemo(() => {
    const todaysAllDone =
      snapshot.todaysProblems.length > 0 &&
      snapshot.todaysProblems.every((p) => solvedIds.has(p.problemId));
    if (!todaysAllDone) return snapshot.todaysProblems;

    const nextUnsolved = snapshot.activeWeek.problems.find((p) => !solvedIds.has(p.problemId));
    return nextUnsolved ? [...snapshot.todaysProblems, nextUnsolved] : snapshot.todaysProblems;
  }, [snapshot, solvedIds]);

  const handleQuickMarkDone = (item: PatternProblemItem) => {
    logAttempt(
      item.problemId,
      buildQuickJavaAttempt(
        item,
        snapshot.activeWeek.title,
        snapshot.activeWeek.timeSpaceTarget
      )
    );
    soundService.playCheckSound();
  };

  return (
    <section aria-label="Today's 36-Pattern DSA Plan">
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-purple-950/35 via-[#0d1017] to-blue-950/25 border border-purple-500/35 space-y-3 shadow-md">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold">
                <Brain size={12} />
                <span>
                  WEEK {snapshot.weekNumber}/36 • DAY {snapshot.dayOfWeek}/7
                </span>
              </span>
              <span className="text-gray-400">{dateRange.label}</span>
              <span className="text-emerald-300 font-bold">
                {weekSolvedCount}/{snapshot.activeWeek.problems.length} this week
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-black text-white">
              This Week&apos;s Pattern: {snapshot.activeWeek.title}
            </h2>
            <p className="text-xs text-gray-300">
              <strong className="text-purple-300">{snapshot.dayFocusLabel}:</strong>{' '}
              {snapshot.dayActionSummary}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setShowTrickDetails((prev) => !prev)}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-purple-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb size={13} />
              <span>{showTrickDetails ? 'Hide Trick' : 'Trick & Template'}</span>
              {showTrickDetails ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            <Link
              to="/dsa"
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <span>All 36 Patterns</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Collapsible Pattern Trick, Triggers & Java Template */}
        {showTrickDetails && (
          <div className="p-3.5 rounded-xl bg-black/40 border border-purple-500/20 space-y-2.5 text-xs">
            <div>
              <span className="font-bold text-blue-300">When to spot it: </span>
              <span className="text-gray-300">{snapshot.activeWeek.whenToSpot.join(' • ')}</span>
            </div>
            <div>
              <span className="font-bold text-purple-300">Core trick: </span>
              <span className="text-gray-200">{snapshot.activeWeek.coreTrick}</span>
            </div>
            <div className="rounded-lg bg-black/60 border border-white/10 p-2.5">
              <div className="text-[11px] font-mono text-emerald-300 font-bold flex items-center gap-1 mb-1">
                <Code2 size={12} />
                <span>Java Template</span>
              </div>
              <pre className="text-[11px] font-mono text-gray-200 overflow-x-auto leading-relaxed">
                <code>{snapshot.activeWeek.javaTemplate}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Today's LeetCode Problems */}
        <div className="space-y-2">
          {displayProblems.map((prob) => {
            const isSolved = solvedIds.has(prob.problemId);
            const isUpNext = prob.suggestedDay !== snapshot.dayOfWeek;

            return (
              <div
                key={prob.problemId}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                  isSolved
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                        prob.difficulty === 'EASY'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : prob.difficulty === 'MEDIUM'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                    {isUpNext && (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-mono font-bold">
                        UP NEXT (Day {prob.suggestedDay})
                      </span>
                    )}
                    <span className={`font-bold ${isSolved ? 'text-emerald-200 line-through' : 'text-white'}`}>
                      #{prob.leetcodeNumber}. {prob.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-300">
                    <strong className="text-purple-300">Trick: </strong>
                    {prob.trick}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {isSolved ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      <span>Solved</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQuickMarkDone(prob)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600/85 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      title="Mark solved in Java & add to FSRS revision queue"
                    >
                      <Check size={12} />
                      <span>Mark Done</span>
                    </button>
                  )}

                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                  >
                    <span>Solve on LeetCode</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
