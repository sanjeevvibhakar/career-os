import { describe, it, expect } from 'vitest';
import {
  DSA_36_PATTERNS,
  DSA_36_PHASES,
  DEFAULT_36_PLAN_START_DATE,
  buildQuickJavaAttempt,
  getPlanProgressForDate,
  getWeekDateRange,
} from './dsa36PatternsData';
import { DSA_PROBLEMS } from './dsaProblems';
import { useDsaStore } from '../stores/dsaStore';

describe('DSA 36-Pattern Weekly A-Z Curriculum', () => {
  it('contains all 36 sequential weekly patterns across 7 phases', () => {
    expect(DSA_36_PATTERNS.length).toBe(36);
    expect(DSA_36_PHASES.length).toBe(7);

    DSA_36_PATTERNS.forEach((pattern, idx) => {
      expect(pattern.weekNumber).toBe(idx + 1);
      expect(pattern.whenToSpot.length).toBeGreaterThanOrEqual(2);
      expect(pattern.coreTrick.trim().length).toBeGreaterThan(20);
      expect(pattern.javaTemplate.trim().length).toBeGreaterThan(15);
      expect(pattern.tipsAndPitfalls.length).toBeGreaterThanOrEqual(2);
      expect(pattern.problems.length).toBeGreaterThanOrEqual(4);
    });
  });

  it('links every problem in all 36 patterns to a valid DSA_PROBLEMS entry in Easy -> Medium -> Hard order', () => {
    const byId = new Map(DSA_PROBLEMS.map((p) => [p.id, p]));
    const diffRank = { EASY: 1, MEDIUM: 2, HARD: 3 } as const;

    for (const pattern of DSA_36_PATTERNS) {
      const seenInWeek = new Set<number>();
      let prevRank = 0;

      for (const item of pattern.problems) {
        expect(seenInWeek.has(item.problemId)).toBe(false);
        seenInWeek.add(item.problemId);

        const seed = byId.get(item.problemId);
        expect(seed, `Missing problemId ${item.problemId} (${item.name}) in DSA_PROBLEMS`).toBeDefined();
        expect(seed?.difficulty).toBe(item.difficulty);
        expect(item.url.startsWith('https://leetcode.com/problems/')).toBe(true);
        expect(item.trick.trim().length).toBeGreaterThan(5);

        const currentRank = diffRank[item.difficulty];
        expect(currentRank).toBeGreaterThanOrEqual(prevRank);
        prevRank = currentRank;
      }
    }
  });

  it('schedules Week 1 on Jan 1 2027 and advances one pattern per week through Week 36', () => {
    expect(DEFAULT_36_PLAN_START_DATE).toBe('2027-01-01');

    const day1 = getPlanProgressForDate('2027-01-01');
    expect(day1.weekNumber).toBe(1);
    expect(day1.dayOfWeek).toBe(1);
    expect(day1.activeWeek.title).toContain('Arrays');
    expect(day1.weekStartDate).toBe('2027-01-01');
    expect(day1.weekEndDate).toBe('2027-01-07');
    expect(day1.todaysProblems.length).toBeGreaterThanOrEqual(2);
    expect(day1.todaysProblems.every((p) => p.difficulty === 'EASY')).toBe(true);

    const week2Day1 = getPlanProgressForDate('2027-01-08');
    expect(week2Day1.weekNumber).toBe(2);
    expect(week2Day1.dayOfWeek).toBe(1);
    expect(week2Day1.activeWeek.title).toContain('Two Pointers');

    const week36End = getWeekDateRange(36, '2027-01-01');
    expect(week36End.startDate).toBe('2027-09-03');
    expect(week36End.endDate).toBe('2027-09-09');

    const lastDay = getPlanProgressForDate('2027-09-09');
    expect(lastDay.weekNumber).toBe(36);
    expect(lastDay.dayOfWeek).toBe(7);
    expect(lastDay.isCompletedPlan).toBe(false);
  });

  it('builds quick Java attempt payloads and persists valid start dates in dsaStore', () => {
    const week1 = DSA_36_PATTERNS[0];
    const payload = buildQuickJavaAttempt(week1.problems[0], week1.title, week1.timeSpaceTarget);
    expect(payload.language).toBe('JAVA');
    expect(payload.solvedIndependently).toBe(true);
    expect(payload.timeTakenMin).toBe(15);

    const store = useDsaStore.getState();
    expect(store.planStartDate).toBe('2027-01-01');
    store.setPlanStartDate('2027-02-01');
    expect(useDsaStore.getState().planStartDate).toBe('2027-02-01');
    store.setPlanStartDate('invalid-date');
    expect(useDsaStore.getState().planStartDate).toBe('2027-02-01');
    store.setPlanStartDate('2027-01-01');
  });
});
