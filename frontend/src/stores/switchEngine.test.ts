import { describe, it, expect, beforeEach } from 'vitest';
import { DEFAULT_SCHEDULE, useDailyStore } from './dailyStore';
import {
  DEFAULT_BUDGET_CONFIG,
  DEFAULT_FIXED_LINE_ITEMS,
  DEFAULT_LIQUIDITY_TARGETS,
  computeDailyBreakdown,
  computeMonthlyBudgetSummary,
  computeMonthlyLedgerSummary,
  computeWeeklyRollup,
  getDaysInMonth,
  useBudgetStore,
} from './budgetStore';
import {
  computeFsrsRetrievability,
  scheduleFsrsCard,
  useDsaStore,
} from './dsaStore';
import {
  INITIAL_CAREER_PROFILE,
  INITIAL_ROADMAP_PHASES,
  INITIAL_JOB_OPPORTUNITIES,
} from '../data/careerRoadmapData';

describe('Career OS Finalized Spec Verification', () => {
  beforeEach(() => {
    useDailyStore.setState({
      schedule: DEFAULT_SCHEDULE,
      mindfulnessLogs: {},
      mvdModeByDate: {},
    });
    useBudgetStore.setState({
      config: DEFAULT_BUDGET_CONFIG,
      liquidity: DEFAULT_LIQUIDITY_TARGETS,
      sundayAudits: [],
      salaryDayTransferDoneByMonth: {},
      fixedLineItems: DEFAULT_FIXED_LINE_ITEMS,
      dailyExpenses: [],
    });
    useDsaStore.setState({
      attempts: [],
      revisions: [],
      fsrsCards: {},
    });
  });

  it('enforces strict office-vs-home wall in weekday schedule with Wednesday mobility & spillover', () => {
    const mon = DEFAULT_SCHEDULE.Monday;
    const wed = DEFAULT_SCHEDULE.Wednesday;

    // 12:30-18:00 TCS office is strictly React/React Native, zero DSA/Java
    const tcsMon = mon.find((b) => b.time === '12:30-18:00');
    expect(tcsMon?.category).toBe('work');
    expect(tcsMon?.activity).toContain('17:55 Shutdown Note');
    expect(tcsMon?.rule).toContain('Zero DSA/Java at office');

    // Morning Deep Work 08:15-10:15
    const morningMon = mon.find((b) => b.time === '08:15-10:15');
    expect(morningMon?.activity).toContain('Java 25');

    // Wednesday 06:45 mandatory mobility & 20:30 zero-guilt spillover slot
    const wedGym = wed.find((b) => b.time === '06:45-07:45');
    expect(wedGym?.activity).toContain('Mobility');
    const wedEvening = wed.find((b) => b.time === '20:30-21:15');
    expect(wedEvening?.activity).toContain('Zero-Guilt Spillover');

    // Weekend protects brother's place
    const satOff = DEFAULT_SCHEDULE.Saturday.find((b) => b.time === '11:30-22:30');
    expect(satOff?.activity).toContain("Brother's Place");
  });

  it('toggles MVD mode and saves daily mindfulness + 17:55 TCS shutdown logs', () => {
    const store = useDailyStore.getState();
    const date = '2026-12-16';

    expect(store.isMvdMode(date)).toBe(false);
    store.toggleMvdMode(date);
    expect(useDailyStore.getState().isMvdMode(date)).toBe(true);

    store.saveMindfulnessLog(date, {
      morningBreathworkDone: true,
      preWorkoutFuelDone: true,
      tcsShutdownNote: 'Finish React Native stack navigator tomorrow',
      eveningWin: 'Hand-coded PostgreSQL schema',
      tomorrowPriority: 'Solve 2 Sliding Window problems in Java',
    });

    const log = useDailyStore.getState().getMindfulnessLog(date);
    expect(log.morningBreathworkDone).toBe(true);
    expect(log.preWorkoutFuelDone).toBe(true);
    expect(log.tcsShutdownNote).toContain('React Native');
    expect(log.tomorrowPriority).toContain('Sliding Window');
  });

  it('tracks 4-sprint roadmap, GATE pause, Java DSA choice, and 30 Bengaluru targets', () => {
    expect(INITIAL_CAREER_PROFILE.gatePrepPaused).toBe(true);
    expect(INITIAL_CAREER_PROFILE.dsaLanguage).toBe('JAVA');
    expect(INITIAL_CAREER_PROFILE.officeTrainingSchedule.startHour).toBe(12);
    expect(INITIAL_CAREER_PROFILE.officeTrainingSchedule.endHour).toBe(18);
    expect(INITIAL_ROADMAP_PHASES.length).toBe(4);
    expect(INITIAL_JOB_OPPORTUNITIES.length).toBe(30);
    expect(INITIAL_JOB_OPPORTUNITIES[0].company).toBe('PhonePe');
    expect(INITIAL_JOB_OPPORTUNITIES.every((j) => j.interviewWindow === '09:30–11:30 AM' || j.interviewWindow === 'Post-19:30 PM')).toBe(true);
  });

  it('schedules DSA problems using FSRS Difficulty, Stability, and Retrievability', () => {
    const firstGood = scheduleFsrsCard(null, 1, 3, '2026-12-16', 'Missed edge case');
    expect(firstGood.reps).toBe(1);
    expect(firstGood.stability).toBe(4);
    expect(firstGood.nextReviewDate).toBe('2026-12-20');
    expect(firstGood.mistakeVaultNote).toBe('Missed edge case');

    // Retrievability decays over elapsed days
    const rAt4Days = computeFsrsRetrievability(4, 4);
    expect(rAt4Days).toBeGreaterThan(0.85);
    expect(rAt4Days).toBeLessThan(0.95);

    // Lapse (Again=1) shrinks stability & increments lapses
    const lapsed = scheduleFsrsCard(firstGood, 1, 1, '2026-12-20');
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.state).toBe('RELEARNING');
    expect(lapsed.stability).toBeLessThan(firstGood.stability);
    expect(lapsed.nextReviewDate).toBe('2026-12-21');

    // Store integration
    const dsa = useDsaStore.getState();
    dsa.reviewFsrsCard(2, 4, 'Clean prefix sum');
    const queue = useDsaStore.getState().getFsrsQueue('2026-12-16');
    expect(queue.length).toBe(1);
    expect(queue[0].problemId).toBe(2);
    expect(queue[0].currentRetrievabilityPct).toBe(100);
  });

  it('computes ₹50k monthly budget with Family Support, Buyout Float, and 3-number Sunday audit flagging', () => {
    const summary = computeMonthlyBudgetSummary(
      { ...DEFAULT_BUDGET_CONFIG, familySupportInr: 5000 },
      {
        depositRecoveryTargetInr: 36000,
        depositRecoveredInr: 18000,
        buyoutFloatTargetInr: 50000,
        buyoutFloatSavedInr: 25000,
      }
    );

    expect(summary.spendableAfterFamilyInr).toBe(45000);
    // 5000 family + 12500 flat + 4500 utils + 1800 metro + 1000 rapido + 1350 ins + 0 gym + 5000 personal = 31150
    expect(summary.totalMonthlyExpensesInr).toBe(31150);
    expect(summary.netMonthlySavingsInr).toBe(18850);
    expect(summary.depositRecoveryPct).toBe(50);
    expect(summary.buyoutFloatPct).toBe(50);

    const budgetStore = useBudgetStore.getState();
    budgetStore.logSundayAudit({
      weekStartDate: '2026-12-14',
      sharedFlatBills: 1100,
      commuteSpend: 650,
      personalUpiSpend: 1500, // exceeds 1250 weekly cap
      notes: 'Weekend dinner with brother',
    });

    const audits = useBudgetStore.getState().sundayAudits;
    expect(audits.length).toBe(1);
    expect(audits[0].overPersonalCap).toBe(true);
  });

  it('calculates monthly total from prefilled flat basics, custom lines, daily spends, and occasional expenditure', () => {
    const budget = useBudgetStore.getState();

    // Verify prefilled Kristal Citrine basics (8500 rent + 2600 cook/maid + 800 water + 300 washing + 300 purifier + 1800 metro + 1350 ins = 15650)
    const initialSummary = computeMonthlyLedgerSummary(
      50000,
      DEFAULT_FIXED_LINE_ITEMS,
      [],
      '2026-12',
      '2026-12-16'
    );
    expect(initialSummary.fixedBasicsTotalInr).toBe(15650);

    // Fill placeholder groceries (3000) & add custom line (Whey 2000)
    budget.updateFixedLineItemAmount('fix-groceries', 3000);
    budget.addCustomFixedLineItem('Whey Protein', 2000);

    // Add daily + occasional expenses
    budget.addDailyExpense({
      date: '2026-12-16',
      title: 'Fruits and almonds',
      amountInr: 250,
      type: 'DAILY',
      category: 'FOOD_GROCERIES',
    });
    budget.addDailyExpense({
      date: '2026-12-16',
      title: 'Haircut & pharmacy',
      amountInr: 450,
      type: 'OCCASIONAL',
      category: 'HEALTH_MISC',
    });

    const summary = useBudgetStore.getState().getMonthlyLedgerSummary('2026-12', '2026-12-16');
    expect(summary.fixedBasicsTotalInr).toBe(20650);
    expect(summary.dailyExpensesTotalInr).toBe(250);
    expect(summary.occasionalTotalInr).toBe(450);
    expect(summary.todayTotalInr).toBe(700);
    expect(summary.monthlyGrandTotalInr).toBe(21350);
    expect(summary.remainingBalanceInr).toBe(28650);
  });

  it('divides flat rent and basics per day and rolls daily/occasional spends into weekly and monthly totals', () => {
    expect(getDaysInMonth('2026-12')).toBe(31);
    expect(getDaysInMonth('2027-02')).toBe(28);

    const budget = useBudgetStore.getState();
    budget.addDailyExpense({
      date: '2026-12-16', // Week 3 (Days 15-21)
      title: 'Metro + Rapido',
      amountInr: 120,
      type: 'DAILY',
      category: 'COMMUTE_RAPIDO',
    });
    budget.addDailyExpense({
      date: '2026-12-16',
      title: 'Tea & fruits',
      amountInr: 180,
      type: 'DAILY',
      category: 'FOOD_GROCERIES',
    });
    budget.addDailyExpense({
      date: '2026-12-16',
      title: 'Pharmacy',
      amountInr: 300,
      type: 'OCCASIONAL',
      category: 'HEALTH_MISC',
    });

    const entries = useBudgetStore.getState().dailyExpenses;
    const day = computeDailyBreakdown(DEFAULT_FIXED_LINE_ITEMS, entries, '2026-12-16');
    // Exact / 30: 15650 / 30 = 521.67
    expect(day.daysInMonth).toBe(30);
    expect(day.dailyFixedShareInr).toBe(521.67);
    expect(day.travelTotalInr).toBe(120);
    expect(day.foodTotalInr).toBe(180);
    expect(day.otherDailyTotalInr).toBe(300);
    expect(day.variableTotalInr).toBe(600);
    expect(day.dayGrandTotalInr).toBe(1121.67);

    const weeks = computeWeeklyRollup(DEFAULT_FIXED_LINE_ITEMS, entries, '2026-12');
    expect(weeks.length).toBe(5);
    const week3 = weeks.find((w) => w.weekNumber === 3)!;
    expect(week3.dailyVariableInr).toBe(300);
    expect(week3.occasionalInr).toBe(300);
    expect(week3.weeklyVariableTotalInr).toBe(600);
    expect(week3.daysLoggedCount).toBe(1);

    const monthly = computeMonthlyLedgerSummary(50000, DEFAULT_FIXED_LINE_ITEMS, entries, '2026-12', '2026-12-16');
    expect(monthly.dailyFlatRentOnlyInr).toBe(283.33);
    expect(monthly.dailyCookMaidInr).toBe(86.67);
    expect(monthly.dailyWaterInr).toBe(26.67);
    expect(monthly.dailyAppliancesInr).toBe(20);
    expect(monthly.monthlyGrandTotalInr).toBe(15650 + 600);
  });
});
