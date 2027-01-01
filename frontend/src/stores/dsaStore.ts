import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DSA_TOPICS, DSA_PROBLEMS } from '../data/dsaProblems';
import type { DsaTopicSeed, DsaProblemSeed } from '../data/dsaProblems';
import type { MistakeCategory } from '../types/career';

export interface DsaAttempt {
  id: string;
  problemId: number;
  attemptNumber: number;
  timeTakenMin: number;
  solvedIndependently: boolean;
  approach: string;
  mistake: string;
  complexityTime: string;
  complexitySpace: string;
  lesson: string;
  confidence: number; // 1-5
  attemptedAt: string; // ISO date string
  // Enhanced fields
  language?: string;
  hintUsage?: 'NONE' | 'SMALL_HINT' | 'EDITORIAL_LOOKUP';
  mistakeCategory?: MistakeCategory;
  optimalComplexity?: { time: string; space: string };
  reSolvePerformance?: 'PASS_FIRST_TRY' | 'STRUGGLED' | 'FAILED';
}

export interface DsaRevision {
  id: string;
  attemptId: string;
  problemId: number;
  revisionNumber: number; // 1-5
  scheduledDate: string; // ISO date string
  completedDate: string | null;
  timeTakenMin: number | null;
  confidence: number | null;
  status: 'PENDING' | 'COMPLETED' | 'SKIPPED';
  reSolvePerformance?: 'PASS_FIRST_TRY' | 'STRUGGLED' | 'FAILED';
}

export interface PatternPerformance {
  pattern: string;
  topicName: string;
  solvedCount: number;
  avgConfidence: number;
  independentSolveRatePct: number;
  isStrong: boolean;
  isWeak: boolean;
}

export type FsrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy
export type FsrsCardState = 'NEW' | 'LEARNING' | 'REVIEW' | 'RELEARNING';

export interface FsrsCard {
  problemId: number;
  difficulty: number; // D in [1.0, 10.0]
  stability: number; // S in days (> 0)
  retrievability: number; // R in [0, 1]
  reps: number;
  lapses: number;
  state: FsrsCardState;
  lastReviewDate: string; // YYYY-MM-DD
  nextReviewDate: string; // YYYY-MM-DD
  mistakeVaultNote?: string;
  language: 'JAVA' | 'CPP';
}

export interface FsrsDueItem extends FsrsCard {
  problemName: string;
  topicName: string;
  pattern: string;
  problemDifficulty: 'EASY' | 'MEDIUM' | 'HARD';
  currentRetrievabilityPct: number;
  isDue: boolean;
}

const FSRS_FACTOR = 19 / 81;
const FSRS_DECAY = -0.5;

export function computeFsrsRetrievability(stabilityDays: number, elapsedDays: number): number {
  if (elapsedDays <= 0) return 1;
  const safeS = Math.max(0.5, stabilityDays);
  return Math.max(0, Math.min(1, Math.pow(1 + FSRS_FACTOR * (elapsedDays / safeS), FSRS_DECAY)));
}

function addDaysUtc(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + Math.max(1, Math.round(days)));
  return dt.toISOString().split('T')[0];
}

function daysBetweenUtc(fromDateStr: string, toDateStr: string): number {
  const [y1, m1, d1] = fromDateStr.split('-').map(Number);
  const [y2, m2, d2] = toDateStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.round((t2 - t1) / 86_400_000));
}

export function scheduleFsrsCard(
  prev: FsrsCard | null,
  problemId: number,
  rating: FsrsRating,
  todayStr: string = new Date().toISOString().split('T')[0],
  mistakeVaultNote?: string
): FsrsCard {
  const clampD = (val: number) => Math.round(Math.min(10, Math.max(1, val)) * 100) / 100;
  const round2 = (val: number) => Math.round(val * 100) / 100;

  if (!prev) {
    const initStabilityByRating: Record<FsrsRating, number> = { 1: 1, 2: 2, 3: 4, 4: 7 };
    const initDifficultyByRating: Record<FsrsRating, number> = { 1: 7.5, 2: 6.2, 3: 5.0, 4: 3.5 };
    const stability = initStabilityByRating[rating];
    const difficulty = initDifficultyByRating[rating];
    const interval = rating === 1 ? 1 : Math.max(1, Math.round(stability));
    return {
      problemId,
      difficulty,
      stability,
      retrievability: 1,
      reps: 1,
      lapses: rating === 1 ? 1 : 0,
      state: rating === 1 ? 'LEARNING' : 'REVIEW',
      lastReviewDate: todayStr,
      nextReviewDate: addDaysUtc(todayStr, interval),
      mistakeVaultNote: mistakeVaultNote || undefined,
      language: 'JAVA',
    };
  }

  const elapsed = daysBetweenUtc(prev.lastReviewDate, todayStr);
  const retrievability = computeFsrsRetrievability(prev.stability, elapsed);
  const nextDifficulty = clampD(prev.difficulty - 0.65 * (rating - 3));

  let nextStability: number;
  let nextState: FsrsCardState = 'REVIEW';
  let lapses = prev.lapses;

  if (rating === 1) {
    // Lapse: stability shrinks to force rapid reinforcement
    nextStability = Math.max(1, round2(prev.stability * 0.35));
    nextState = 'RELEARNING';
    lapses += 1;
  } else {
    const hardPenalty = rating === 2 ? 0.8 : 1.0;
    const easyBonus = rating === 4 ? 1.35 : 1.0;
    const growth =
      1 +
      Math.exp(1.1) *
        (11 - nextDifficulty) *
        Math.pow(Math.max(1, prev.stability), -0.25) *
        (Math.exp((1 - retrievability) * 0.9) - 0.5) *
        hardPenalty *
        easyBonus;
    nextStability = Math.min(180, Math.max(1, round2(prev.stability * Math.max(1.15, growth))));
  }

  const intervalDays = rating === 1 ? 1 : Math.max(1, Math.round(nextStability));
  return {
    ...prev,
    difficulty: nextDifficulty,
    stability: nextStability,
    retrievability: 1,
    reps: prev.reps + 1,
    lapses,
    state: nextState,
    lastReviewDate: todayStr,
    nextReviewDate: addDaysUtc(todayStr, intervalDays),
    mistakeVaultNote: mistakeVaultNote !== undefined ? mistakeVaultNote : prev.mistakeVaultNote,
    language: 'JAVA',
  };
}

export interface DsaState {
  topics: DsaTopicSeed[];
  problems: DsaProblemSeed[];
  attempts: DsaAttempt[];
  revisions: DsaRevision[];
  fsrsCards: Record<number, FsrsCard>;
  planStartDate: string; // YYYY-MM-DD (default: 2027-01-01)
  
  setPlanStartDate: (dateStr: string) => void;
  addCustomProblem: (problem: Omit<DsaProblemSeed, 'id'>) => number;
  logAttempt: (problemId: number, data: Omit<DsaAttempt, 'id' | 'problemId' | 'attemptNumber' | 'attemptedAt'>) => void;
  completeRevision: (revisionId: string, timeTakenMin: number, confidence: number, performance?: 'PASS_FIRST_TRY' | 'STRUGGLED' | 'FAILED') => void;
  skipRevision: (revisionId: string) => void;
  reviewFsrsCard: (problemId: number, rating: FsrsRating, mistakeVaultNote?: string) => void;
  getFsrsQueue: (referenceDateStr?: string) => FsrsDueItem[];
  
  getTopicStats: () => { topicId: number; name: string; icon: string; color: string; description: string; total: number; solved: number; avgConfidence: number }[];
  getProblemsByTopic: (topicId: number) => (DsaProblemSeed & { attemptCount: number; lastAttemptDate: string | null; confidence: number; nextRevisionDate: string | null })[];
  getDueRevisions: () => (DsaRevision & { problemName: string; topicName: string; pattern: string; difficulty: string })[];
  getStats: () => { totalSolved: number; totalProblems: number; easy: number; medium: number; hard: number; streakDays: number; independentSolveRatePct: number };
  getHeatmap: () => Record<string, number>;
  getPatternAnalysis: () => {
    strongPatterns: PatternPerformance[];
    weakPatterns: PatternPerformance[];
    recurringMistakes: { category: MistakeCategory; count: number }[];
  };
  getTimedAccuracy: () => {
    totalAttemptCount: number;
    independentSolveRatePct: number;
    avgTimeMin: number;
    under30MinRatePct: number;
  };
}

export const useDsaStore = create<DsaState>()(
  persist(
    (set, get) => ({
      topics: DSA_TOPICS,
      problems: DSA_PROBLEMS,
      attempts: [],
      revisions: [],
      fsrsCards: {},
      planStartDate: '2027-01-01',

      setPlanStartDate: (dateStr) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          set({ planStartDate: dateStr });
        }
      },

      addCustomProblem: (problem) => {
        const state = get();
        const maxId = state.problems.reduce((max, p) => Math.max(max, p.id), 999);
        const newId = maxId + 1;
        const newProblem: DsaProblemSeed = {
          ...problem,
          id: newId,
        };
        set({
          problems: [newProblem, ...state.problems],
        });
        return newId;
      },

      logAttempt: (problemId, data) => {
        set((state) => {
          const problemAttempts = state.attempts.filter(a => a.problemId === problemId);
          const attemptNumber = problemAttempts.length + 1;
          const newAttempt: DsaAttempt = {
            ...data,
            id: crypto.randomUUID(),
            problemId,
            attemptNumber,
            attemptedAt: new Date().toISOString(),
          };

          // Standard spaced repetition intervals (1, 3, 7, 21, 60 days)
          // If low confidence (<= 2) or hint was used, shorten interval to reinforce faster
          const baseIntervals = data.confidence <= 2 || data.hintUsage === 'EDITORIAL_LOOKUP'
            ? [1, 2, 5, 14, 30]
            : [1, 3, 7, 21, 60];

          const newRevisions: DsaRevision[] = baseIntervals.map((days, index) => {
            const scheduledDate = new Date();
            scheduledDate.setDate(scheduledDate.getDate() + days);
            return {
              id: crypto.randomUUID(),
              attemptId: newAttempt.id,
              problemId,
              revisionNumber: index + 1,
              scheduledDate: scheduledDate.toISOString().split('T')[0],
              completedDate: null,
              timeTakenMin: null,
              confidence: null,
              status: 'PENDING',
            };
          });

          const todayStr = new Date().toISOString().split('T')[0];
          const fsrsRating: FsrsRating =
            data.reSolvePerformance === 'FAILED' || data.hintUsage === 'EDITORIAL_LOOKUP'
              ? 1
              : data.reSolvePerformance === 'STRUGGLED' || !data.solvedIndependently
              ? 2
              : data.confidence >= 5
              ? 4
              : 3;
          const prevCard = state.fsrsCards?.[problemId] || null;
          const nextCard = scheduleFsrsCard(
            prevCard,
            problemId,
            fsrsRating,
            todayStr,
            data.mistake && data.mistake !== 'None' ? data.mistake : undefined
          );

          return {
            attempts: [...state.attempts, newAttempt],
            revisions: [...state.revisions, ...newRevisions],
            fsrsCards: {
              ...(state.fsrsCards || {}),
              [problemId]: nextCard,
            },
          };
        });
      },

      completeRevision: (revisionId, timeTakenMin, confidence, performance = 'PASS_FIRST_TRY') => {
        set((state) => {
          const targetRev = state.revisions.find(r => r.id === revisionId);
          const updatedRevisions = state.revisions.map(rev =>
            rev.id === revisionId
              ? { 
                  ...rev, 
                  status: 'COMPLETED' as const, 
                  completedDate: new Date().toISOString(), 
                  timeTakenMin, 
                  confidence,
                  reSolvePerformance: performance
                }
              : rev
          );

          // If user struggled or failed during recall, automatically schedule a reinforcement review in 2 days
          if (targetRev && (performance === 'FAILED' || performance === 'STRUGGLED' || confidence <= 2)) {
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + 2);
            const reinforcementRev: DsaRevision = {
              id: crypto.randomUUID(),
              attemptId: targetRev.attemptId,
              problemId: targetRev.problemId,
              revisionNumber: targetRev.revisionNumber + 1,
              scheduledDate: nextDate.toISOString().split('T')[0],
              completedDate: null,
              timeTakenMin: null,
              confidence: null,
              status: 'PENDING',
            };
            return { revisions: [...updatedRevisions, reinforcementRev] };
          }

          return { revisions: updatedRevisions };
        });
      },

      skipRevision: (revisionId) => {
        set((state) => ({
          revisions: state.revisions.map(rev =>
            rev.id === revisionId ? { ...rev, status: 'SKIPPED' as const } : rev
          )
        }));
      },

      reviewFsrsCard: (problemId, rating, mistakeVaultNote) => {
        set((state) => {
          const todayStr = new Date().toISOString().split('T')[0];
          const prev = state.fsrsCards?.[problemId] || null;
          const updated = scheduleFsrsCard(prev, problemId, rating, todayStr, mistakeVaultNote);
          return {
            fsrsCards: {
              ...(state.fsrsCards || {}),
              [problemId]: updated,
            },
          };
        });
      },

      getFsrsQueue: (referenceDateStr) => {
        const state = get();
        const todayStr = referenceDateStr || new Date().toISOString().split('T')[0];
        const cards = Object.values(state.fsrsCards || {});
        return cards
          .map((card) => {
            const problem = state.problems.find((p) => p.id === card.problemId);
            const topic = state.topics.find((t) => t.id === problem?.topicId);
            const elapsed = daysBetweenUtc(card.lastReviewDate, todayStr);
            const currentR = computeFsrsRetrievability(card.stability, elapsed);
            return {
              ...card,
              retrievability: currentR,
              problemName: problem?.name || `Problem #${card.problemId}`,
              topicName: topic?.name || 'Java DSA',
              pattern: problem?.pattern || 'General Pattern',
              problemDifficulty: problem?.difficulty || 'MEDIUM',
              currentRetrievabilityPct: Math.round(currentR * 100),
              isDue: card.nextReviewDate <= todayStr,
            };
          })
          .sort((a, b) => {
            if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
            return a.currentRetrievabilityPct - b.currentRetrievabilityPct;
          });
      },

      getTopicStats: () => {
        const state = get();
        return state.topics.map(topic => {
          const topicProblems = state.problems.filter(p => p.topicId === topic.id);
          const solvedProblems = topicProblems.filter(p => state.attempts.some(a => a.problemId === p.id));
          const totalConfidence = solvedProblems.reduce((sum, p) => {
            const attempts = state.attempts.filter(a => a.problemId === p.id);
            const latest = attempts.sort((a, b) => new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime())[0];
            return sum + (latest?.confidence || 0);
          }, 0);
          
          return {
            topicId: topic.id,
            name: topic.name,
            icon: topic.icon,
            color: topic.color,
            description: topic.description,
            total: topicProblems.length,
            solved: solvedProblems.length,
            avgConfidence: solvedProblems.length ? totalConfidence / solvedProblems.length : 0,
          };
        });
      },

      getProblemsByTopic: (topicId) => {
        const state = get();
        const problems = state.problems.filter(p => p.topicId === topicId);
        
        return problems.map(p => {
          const attempts = state.attempts.filter(a => a.problemId === p.id).sort((a, b) => new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime());
          const pendingRevisions = state.revisions.filter(r => r.problemId === p.id && r.status === 'PENDING').sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
          
          return {
            ...p,
            attemptCount: attempts.length,
            lastAttemptDate: attempts.length > 0 ? attempts[0].attemptedAt : null,
            confidence: attempts.length > 0 ? attempts[0].confidence : 0,
            nextRevisionDate: pendingRevisions.length > 0 ? pendingRevisions[0].scheduledDate : null,
          };
        });
      },

      getDueRevisions: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];
        return state.revisions
          .filter(r => r.status === 'PENDING' && r.scheduledDate <= today)
          .map(r => {
            const problem = state.problems.find(p => p.id === r.problemId);
            const topic = state.topics.find(t => t.id === problem?.topicId);
            return {
              ...r,
              problemName: problem?.name || 'Unknown',
              topicName: topic?.name || 'Unknown',
              pattern: problem?.pattern || 'Unknown',
              difficulty: problem?.difficulty || 'MEDIUM',
            };
          });
      },

      getStats: () => {
        const state = get();
        const solvedProblemsIds = new Set(state.attempts.map(a => a.problemId));
        const solvedProblems = state.problems.filter(p => solvedProblemsIds.has(p.id));
        
        const dates = [...new Set(state.attempts.map(a => a.attemptedAt.split('T')[0]))].sort();
        let streakDays = 0;
        const today = new Date().toISOString().split('T')[0];
        let currentDate = new Date(today);
        
        while(true) {
          const dateStr = currentDate.toISOString().split('T')[0];
          if (dates.includes(dateStr)) {
            streakDays++;
            currentDate.setDate(currentDate.getDate() - 1);
          } else if (dateStr === today) {
            currentDate.setDate(currentDate.getDate() - 1);
          } else {
            break;
          }
        }

        const independentCount = state.attempts.filter(a => a.solvedIndependently).length;
        const independentSolveRatePct = state.attempts.length > 0
          ? Math.round((independentCount / state.attempts.length) * 100)
          : 0;
        
        return {
          totalSolved: solvedProblems.length,
          totalProblems: state.problems.length,
          easy: solvedProblems.filter(p => p.difficulty === 'EASY').length,
          medium: solvedProblems.filter(p => p.difficulty === 'MEDIUM').length,
          hard: solvedProblems.filter(p => p.difficulty === 'HARD').length,
          streakDays,
          independentSolveRatePct,
        };
      },

      getHeatmap: () => {
        const state = get();
        return state.attempts.reduce((acc, attempt) => {
          const date = attempt.attemptedAt.split('T')[0];
          acc[date] = (acc[date] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
      },

      getPatternAnalysis: () => {
        const state = get();
        const patternMap: Record<string, { pattern: string; topicName: string; confidences: number[]; independentCount: number; totalCount: number }> = {};

        state.attempts.forEach((a) => {
          const problem = state.problems.find(p => p.id === a.problemId);
          if (!problem) return;
          const pattern = problem.pattern || 'General';
          const topic = state.topics.find(t => t.id === problem.topicId);
          const topicName = topic?.name || 'Algorithms';

          if (!patternMap[pattern]) {
            patternMap[pattern] = { pattern, topicName, confidences: [], independentCount: 0, totalCount: 0 };
          }
          patternMap[pattern].confidences.push(a.confidence);
          if (a.solvedIndependently) patternMap[pattern].independentCount++;
          patternMap[pattern].totalCount++;
        });

        const patternList: PatternPerformance[] = Object.values(patternMap).map(p => {
          const avgConfidence = p.confidences.reduce((a, b) => a + b, 0) / p.confidences.length;
          const independentSolveRatePct = Math.round((p.independentCount / p.totalCount) * 100);
          return {
            pattern: p.pattern,
            topicName: p.topicName,
            solvedCount: p.totalCount,
            avgConfidence: Math.round(avgConfidence * 10) / 10,
            independentSolveRatePct,
            isStrong: avgConfidence >= 4.0 && independentSolveRatePct >= 75,
            isWeak: avgConfidence < 3.2 || independentSolveRatePct < 60,
          };
        });

        const strongPatterns = patternList.filter(p => p.isStrong).sort((a, b) => b.solvedCount - a.solvedCount);
        const weakPatterns = patternList.filter(p => p.isWeak).sort((a, b) => a.avgConfidence - b.avgConfidence);

        // Tally recurring mistakes
        const mistakeCounts: Record<MistakeCategory, number> = {
          PATTERN_NOT_RECOGNIZED: 0,
          INCORRECT_ALGORITHM: 0,
          INCORRECT_COMPLEXITY: 0,
          EDGE_CASE_FAILURE: 0,
          IMPLEMENTATION_ERROR: 0,
          COULD_NOT_EXPLAIN: 0,
          TIME_MANAGEMENT: 0,
        };

        state.attempts.forEach((a) => {
          if (a.mistakeCategory && mistakeCounts[a.mistakeCategory] !== undefined) {
            mistakeCounts[a.mistakeCategory]++;
          }
        });

        const recurringMistakes = (Object.entries(mistakeCounts) as [MistakeCategory, number][])
          .filter(([_, count]) => count > 0)
          .map(([category, count]) => ({ category, count }))
          .sort((a, b) => b.count - a.count);

        return {
          strongPatterns,
          weakPatterns,
          recurringMistakes,
        };
      },

      getTimedAccuracy: () => {
        const state = get();
        if (state.attempts.length === 0) {
          return {
            totalAttemptCount: 0,
            independentSolveRatePct: 0,
            avgTimeMin: 0,
            under30MinRatePct: 0,
          };
        }

        const totalAttempts = state.attempts.length;
        const independentCount = state.attempts.filter(a => a.solvedIndependently).length;
        const totalTime = state.attempts.reduce((sum, a) => sum + (a.timeTakenMin || 0), 0);
        const under30Count = state.attempts.filter(a => (a.timeTakenMin || 0) <= 30).length;

        return {
          totalAttemptCount: totalAttempts,
          independentSolveRatePct: Math.round((independentCount / totalAttempts) * 100),
          avgTimeMin: Math.round(totalTime / totalAttempts),
          under30MinRatePct: Math.round((under30Count / totalAttempts) * 100),
        };
      },
    }),
    {
      name: 'career-os-dsa',
      version: 5,
      migrate: (persistedState: any) => {
        const seedIds = new Set(DSA_PROBLEMS.map((p) => p.id));
        const customProblems = Array.isArray(persistedState?.problems)
          ? persistedState.problems.filter((p: DsaProblemSeed) => !seedIds.has(p.id))
          : [];
        return {
          ...persistedState,
          topics: DSA_TOPICS,
          problems: [...DSA_PROBLEMS, ...customProblems],
          fsrsCards: persistedState?.fsrsCards || {},
          planStartDate: persistedState?.planStartDate || '2027-01-01',
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          const seedIds = new Set(DSA_PROBLEMS.map((p) => p.id));
          const customProblems = (state.problems || []).filter((p) => !seedIds.has(p.id));
          state.problems = [...DSA_PROBLEMS, ...customProblems];
          state.topics = DSA_TOPICS;
          if (!state.fsrsCards) state.fsrsCards = {};
          if (!state.planStartDate) state.planStartDate = '2027-01-01';
        }
      }
    }
  )
);
