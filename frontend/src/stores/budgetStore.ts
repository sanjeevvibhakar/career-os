import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SundayBudgetAudit {
  id: string;
  weekStartDate: string; // YYYY-MM-DD (Monday or Sunday anchor)
  sharedFlatBills: number; // Weekly share of groceries/utilities
  commuteSpend: number; // Metro + monsoon/interview Rapido
  personalUpiSpend: number; // Discretionary personal/brother visits/fun
  notes: string;
  overPersonalCap: boolean;
  createdAt: string;
}

export interface PostSwitchMilestoneReward {
  id: string;
  title: string;
  estimatedCostInr: number;
  unlockCondition: string;
  status: 'LOCKED_POST_SWITCH' | 'UNLOCKED';
}

export interface MonthlyFixedItem {
  id: string;
  name: string;
  amountInr: number;
  placeholderAmountInr?: number;
  category: 'FLAT_BASIC' | 'UTILITY_PLACEHOLDER' | 'COMMUTE_INSURANCE' | 'FAMILY' | 'CUSTOM';
  isPrefilled: boolean;
  note?: string;
}

export type ExpenseEntryType = 'DAILY' | 'OCCASIONAL';

export type ExpenseCategory =
  | 'FOOD_GROCERIES'
  | 'COMMUTE_RAPIDO'
  | 'FLAT_SHARED'
  | 'PERSONAL_FUN'
  | 'FAMILY'
  | 'HEALTH_MISC';

export interface DailyExpenseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  amountInr: number;
  type: ExpenseEntryType;
  category: ExpenseCategory;
  note?: string;
  createdAt: string;
}

export interface MonthlyLedgerSummary {
  yearMonth: string;
  daysInMonth: number;
  incomeInr: number;
  fixedBasicsTotalInr: number;
  flatOnlyTotalInr: number;
  dailyFlatRentOnlyInr: number;
  dailyCookMaidInr: number;
  dailyWaterInr: number;
  dailyAppliancesInr: number;
  dailyFlatBasicsPerDayInr: number;
  dailyAllFixedPerDayInr: number;
  dailyExpensesTotalInr: number;
  occasionalTotalInr: number;
  todayTotalInr: number;
  todayGrandTotalWithFixedInr: number;
  monthlyGrandTotalInr: number;
  remainingBalanceInr: number;
  savingsRatePct: number;
}

export interface DailyDaySummary {
  date: string;
  daysInMonth: number;
  dailyFixedShareInr: number;
  travelTotalInr: number;
  foodTotalInr: number;
  otherDailyTotalInr: number;
  occasionalTotalInr: number;
  variableTotalInr: number;
  dayGrandTotalInr: number;
  entries: DailyExpenseEntry[];
}

export interface WeeklyRollupBucket {
  weekNumber: number;
  label: string;
  dailyVariableInr: number;
  occasionalInr: number;
  weeklyVariableTotalInr: number;
  weeklyWithFixedShareInr: number;
  daysLoggedCount: number;
}

export interface MonthlyBudgetConfig {
  monthlyInHandInr: number; // 50,000
  fixedFlatShareInr: number; // 12,500 (8,500 rent+maint + 2,600 cook+maid + 600 appliances + 800 water)
  sharedUtilitiesGroceriesInr: number; // 4,500
  commuteMetroInr: number; // 1,800
  commuteRapidoBufferInr: number; // 1,000 (monsoon + interview-day Rapido buffer)
  familySupportInr: number; // User editable fixed line deducted upfront
  insuranceBufferInr: number; // 1,350 (1,200 - 1,500 health/term buffer)
  gymInr: number; // 0 (Society gym)
  personalMonthlyCapInr: number; // 5,000 (~1,250/week)
  personalWeeklyCapInr: number; // 1,250
}

export interface LiquidityTargets {
  depositRecoveryTargetInr: number; // 36,000 (33k deposit + 3k setup)
  depositRecoveredInr: number;
  buyoutFloatTargetInr: number; // 50,000 target by Feb 2027
  buyoutFloatSavedInr: number;
}

export interface BudgetSummary {
  monthlyInHandInr: number;
  familySupportInr: number;
  spendableAfterFamilyInr: number;
  totalMonthlyExpensesInr: number;
  netMonthlySavingsInr: number;
  savingsRatePct: number;
  depositRecoveryPct: number;
  buyoutFloatPct: number;
}

export const DEFAULT_BUDGET_CONFIG: MonthlyBudgetConfig = {
  monthlyInHandInr: 50000,
  fixedFlatShareInr: 12500,
  sharedUtilitiesGroceriesInr: 4500,
  commuteMetroInr: 1800,
  commuteRapidoBufferInr: 1000,
  familySupportInr: 0,
  insuranceBufferInr: 1350,
  gymInr: 0,
  personalMonthlyCapInr: 5000,
  personalWeeklyCapInr: 1250,
};

export const DEFAULT_LIQUIDITY_TARGETS: LiquidityTargets = {
  depositRecoveryTargetInr: 36000,
  depositRecoveredInr: 0,
  buyoutFloatTargetInr: 50000,
  buyoutFloatSavedInr: 0,
};

export const DEFAULT_LOCKED_REWARDS: PostSwitchMilestoneReward[] = [
  {
    id: 'reward-re',
    title: 'Royal Enfield Motorcycle',
    estimatedCostInr: 235000,
    unlockCondition: 'Locked strictly as post-switch reward (funded by hike/joining bonus — zero EMIs on ₹50k)',
    status: 'LOCKED_POST_SWITCH',
  },
  {
    id: 'reward-iphone',
    title: 'iPhone',
    estimatedCostInr: 80000,
    unlockCondition: 'Locked strictly as post-switch reward (funded by hike/joining bonus — zero EMIs on ₹50k)',
    status: 'LOCKED_POST_SWITCH',
  },
];

export function computeMonthlyBudgetSummary(
  config: MonthlyBudgetConfig,
  liquidity: LiquidityTargets
): BudgetSummary {
  const spendableAfterFamilyInr = Math.max(0, config.monthlyInHandInr - config.familySupportInr);
  const totalLivingInr =
    config.fixedFlatShareInr +
    config.sharedUtilitiesGroceriesInr +
    config.commuteMetroInr +
    config.commuteRapidoBufferInr +
    config.insuranceBufferInr +
    config.gymInr +
    config.personalMonthlyCapInr;

  const totalMonthlyExpensesInr = config.familySupportInr + totalLivingInr;
  const netMonthlySavingsInr = config.monthlyInHandInr - totalMonthlyExpensesInr;
  const savingsRatePct =
    config.monthlyInHandInr > 0
      ? Math.round((netMonthlySavingsInr / config.monthlyInHandInr) * 100)
      : 0;

  const depositRecoveryPct =
    liquidity.depositRecoveryTargetInr > 0
      ? Math.min(100, Math.round((liquidity.depositRecoveredInr / liquidity.depositRecoveryTargetInr) * 100))
      : 0;

  const buyoutFloatPct =
    liquidity.buyoutFloatTargetInr > 0
      ? Math.min(100, Math.round((liquidity.buyoutFloatSavedInr / liquidity.buyoutFloatTargetInr) * 100))
      : 0;

  return {
    monthlyInHandInr: config.monthlyInHandInr,
    familySupportInr: config.familySupportInr,
    spendableAfterFamilyInr,
    totalMonthlyExpensesInr,
    netMonthlySavingsInr,
    savingsRatePct,
    depositRecoveryPct,
    buyoutFloatPct,
  };
}

export const DEFAULT_FIXED_LINE_ITEMS: MonthlyFixedItem[] = [
  {
    id: 'fix-rent',
    name: 'Flat Rent + Maintenance (Kristal Citrine)',
    amountInr: 8500,
    category: 'FLAT_BASIC',
    isPrefilled: true,
    note: 'Prefilled 3BHK room share',
  },
  {
    id: 'fix-cook-maid',
    name: 'Cook + Maid (2 meals + breakfast + cleaning)',
    amountInr: 2600,
    category: 'FLAT_BASIC',
    isPrefilled: true,
    note: 'Prefilled monthly share',
  },
  {
    id: 'fix-water',
    name: 'Water Bill',
    amountInr: 800,
    category: 'FLAT_BASIC',
    isPrefilled: true,
    note: 'Prefilled monthly share',
  },
  {
    id: 'fix-washing-machine',
    name: 'Washing Machine (Rented)',
    amountInr: 300,
    category: 'FLAT_BASIC',
    isPrefilled: true,
    note: 'Prefilled monthly share',
  },
  {
    id: 'fix-water-purifier',
    name: 'Water Purifier (Rented)',
    amountInr: 300,
    category: 'FLAT_BASIC',
    isPrefilled: true,
    note: 'Prefilled monthly share',
  },
  {
    id: 'fix-groceries',
    name: 'Shared Groceries (/3 weekly split)',
    amountInr: 0,
    placeholderAmountInr: 3000,
    category: 'UTILITY_PLACEHOLDER',
    isPrefilled: false,
    note: 'Fill actual monthly groceries share (e.g. ₹3,000)',
  },
  {
    id: 'fix-electricity',
    name: 'Electricity Bill (/3 split)',
    amountInr: 0,
    placeholderAmountInr: 800,
    category: 'UTILITY_PLACEHOLDER',
    isPrefilled: false,
    note: 'Fill BESCOM / flat share (e.g. ₹800)',
  },
  {
    id: 'fix-wifi',
    name: 'Wi-Fi / Broadband (/3 split)',
    amountInr: 0,
    placeholderAmountInr: 400,
    category: 'UTILITY_PLACEHOLDER',
    isPrefilled: false,
    note: 'Fill broadband share (e.g. ₹400)',
  },
  {
    id: 'fix-gas',
    name: 'Cooking Gas / Cylinder (/3 split)',
    amountInr: 0,
    placeholderAmountInr: 350,
    category: 'UTILITY_PLACEHOLDER',
    isPrefilled: false,
    note: 'Fill gas share (e.g. ₹350)',
  },
  {
    id: 'fix-metro',
    name: 'Metro Pass / Card',
    amountInr: 1800,
    placeholderAmountInr: 1800,
    category: 'COMMUTE_INSURANCE',
    isPrefilled: true,
    note: 'Purple Line daily commute',
  },
  {
    id: 'fix-insurance',
    name: 'Health / Term Insurance Buffer',
    amountInr: 1350,
    placeholderAmountInr: 1350,
    category: 'COMMUTE_INSURANCE',
    isPrefilled: true,
    note: 'Zero-coverage-gap protection',
  },
  {
    id: 'fix-family',
    name: 'Family Support (Upfront Fixed)',
    amountInr: 0,
    placeholderAmountInr: 5000,
    category: 'FAMILY',
    isPrefilled: false,
    note: 'Optional fixed monthly transfer',
  },
];

export const STANDARD_DAYS_PER_MONTH = 30;

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function getDaysInMonth(yearMonth: string): number {
  const [yStr, mStr] = yearMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m || m < 1 || m > 12) return 30;
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function computeDailyBreakdown(
  fixedLineItems: MonthlyFixedItem[],
  dailyExpenses: DailyExpenseEntry[],
  dateStr: string
): DailyDaySummary {
  const fixedTotal = fixedLineItems.reduce((sum, item) => sum + (Number(item.amountInr) || 0), 0);
  const dailyFixedShareInr = round2(fixedTotal / STANDARD_DAYS_PER_MONTH);

  const entries = dailyExpenses.filter((e) => e.date === dateStr);
  const travelTotalInr = entries
    .filter((e) => e.category === 'COMMUTE_RAPIDO')
    .reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0);
  const foodTotalInr = entries
    .filter((e) => e.category === 'FOOD_GROCERIES')
    .reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0);
  const occasionalTotalInr = entries
    .filter((e) => e.type === 'OCCASIONAL')
    .reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0);
  const variableTotalInr = round2(entries.reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0));
  const otherDailyTotalInr = round2(Math.max(0, variableTotalInr - travelTotalInr - foodTotalInr));

  return {
    date: dateStr,
    daysInMonth: STANDARD_DAYS_PER_MONTH,
    dailyFixedShareInr,
    travelTotalInr: round2(travelTotalInr),
    foodTotalInr: round2(foodTotalInr),
    otherDailyTotalInr,
    occasionalTotalInr: round2(occasionalTotalInr),
    variableTotalInr,
    dayGrandTotalInr: round2(dailyFixedShareInr + variableTotalInr),
    entries,
  };
}

export function computeWeeklyRollup(
  fixedLineItems: MonthlyFixedItem[],
  dailyExpenses: DailyExpenseEntry[],
  yearMonth: string
): WeeklyRollupBucket[] {
  const daysInMonth = getDaysInMonth(yearMonth);
  const fixedTotal = fixedLineItems.reduce((sum, item) => sum + (Number(item.amountInr) || 0), 0);
  const dailyFixedShare = fixedTotal / STANDARD_DAYS_PER_MONTH;

  const ranges = [
    { weekNumber: 1, start: 1, end: 7 },
    { weekNumber: 2, start: 8, end: 14 },
    { weekNumber: 3, start: 15, end: 21 },
    { weekNumber: 4, start: 22, end: 28 },
    ...(daysInMonth > 28 ? [{ weekNumber: 5, start: 29, end: daysInMonth }] : []),
  ];

  const monthEntries = dailyExpenses.filter((e) => e.date.startsWith(yearMonth));

  return ranges.map((r) => {
    const weekEntries = monthEntries.filter((e) => {
      const day = Number(e.date.split('-')[2]);
      return day >= r.start && day <= r.end;
    });
    const dailyVariableInr = weekEntries
      .filter((e) => e.type === 'DAILY')
      .reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0);
    const occasionalInr = weekEntries
      .filter((e) => e.type === 'OCCASIONAL')
      .reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0);
    const weeklyVariableTotalInr = round2(dailyVariableInr + occasionalInr);
    const spanDays = r.end - r.start + 1;
    const weeklyWithFixedShareInr = round2(dailyFixedShare * spanDays + weeklyVariableTotalInr);
    const daysLoggedCount = new Set(weekEntries.map((e) => e.date)).size;

    return {
      weekNumber: r.weekNumber,
      label: `Week ${r.weekNumber} (Days ${r.start}–${r.end})`,
      dailyVariableInr: round2(dailyVariableInr),
      occasionalInr: round2(occasionalInr),
      weeklyVariableTotalInr,
      weeklyWithFixedShareInr,
      daysLoggedCount,
    };
  });
}

export function computeMonthlyLedgerSummary(
  incomeInr: number,
  fixedLineItems: MonthlyFixedItem[],
  dailyExpenses: DailyExpenseEntry[],
  yearMonth: string,
  todayStr: string = new Date().toISOString().split('T')[0]
): MonthlyLedgerSummary {
  const fixedBasicsTotalInr = fixedLineItems.reduce((sum, item) => sum + (Number(item.amountInr) || 0), 0);
  const flatOnlyTotalInr = fixedLineItems
    .filter((item) => item.category === 'FLAT_BASIC')
    .reduce((sum, item) => sum + (Number(item.amountInr) || 0), 0);

  const byId = (id: string) => Number(fixedLineItems.find((item) => item.id === id)?.amountInr) || 0;
  const dailyFlatRentOnlyInr = round2(byId('fix-rent') / STANDARD_DAYS_PER_MONTH);
  const dailyCookMaidInr = round2(byId('fix-cook-maid') / STANDARD_DAYS_PER_MONTH);
  const dailyWaterInr = round2(byId('fix-water') / STANDARD_DAYS_PER_MONTH);
  const dailyAppliancesInr = round2((byId('fix-washing-machine') + byId('fix-water-purifier')) / STANDARD_DAYS_PER_MONTH);
  const dailyFlatBasicsPerDayInr = round2(flatOnlyTotalInr / STANDARD_DAYS_PER_MONTH);
  const dailyAllFixedPerDayInr = round2(fixedBasicsTotalInr / STANDARD_DAYS_PER_MONTH);

  const monthEntries = dailyExpenses.filter((e) => e.date.startsWith(yearMonth));
  const dailyExpensesTotalInr = round2(
    monthEntries.filter((e) => e.type === 'DAILY').reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0)
  );
  const occasionalTotalInr = round2(
    monthEntries.filter((e) => e.type === 'OCCASIONAL').reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0)
  );
  const todayTotalInr = round2(
    dailyExpenses.filter((e) => e.date === todayStr).reduce((sum, e) => sum + (Number(e.amountInr) || 0), 0)
  );
  const todayGrandTotalWithFixedInr = round2(dailyAllFixedPerDayInr + todayTotalInr);

  const monthlyGrandTotalInr = round2(fixedBasicsTotalInr + dailyExpensesTotalInr + occasionalTotalInr);
  const remainingBalanceInr = round2(incomeInr - monthlyGrandTotalInr);
  const savingsRatePct = incomeInr > 0 ? Math.round((remainingBalanceInr / incomeInr) * 100) : 0;

  return {
    yearMonth,
    daysInMonth: STANDARD_DAYS_PER_MONTH,
    incomeInr,
    fixedBasicsTotalInr,
    flatOnlyTotalInr,
    dailyFlatRentOnlyInr,
    dailyCookMaidInr,
    dailyWaterInr,
    dailyAppliancesInr,
    dailyFlatBasicsPerDayInr,
    dailyAllFixedPerDayInr,
    dailyExpensesTotalInr,
    occasionalTotalInr,
    todayTotalInr,
    todayGrandTotalWithFixedInr,
    monthlyGrandTotalInr,
    remainingBalanceInr,
    savingsRatePct,
  };
}

interface BudgetState {
  config: MonthlyBudgetConfig;
  liquidity: LiquidityTargets;
  lockedRewards: PostSwitchMilestoneReward[];
  sundayAudits: SundayBudgetAudit[];
  salaryDayTransferDoneByMonth: Record<string, boolean>;
  fixedLineItems: MonthlyFixedItem[];
  dailyExpenses: DailyExpenseEntry[];

  updateConfig: (updates: Partial<MonthlyBudgetConfig>) => void;
  updateLiquidity: (updates: Partial<LiquidityTargets>) => void;
  toggleSalaryDayTransfer: (yearMonth: string) => void;
  logSundayAudit: (audit: Omit<SundayBudgetAudit, 'id' | 'overPersonalCap' | 'createdAt'>) => void;
  deleteSundayAudit: (id: string) => void;
  getSummary: () => BudgetSummary;
  resetBudgetToDefaults: () => void;

  // Daily + Fixed + Occasional Ledger Actions
  updateFixedLineItemAmount: (id: string, amountInr: number) => void;
  addCustomFixedLineItem: (name: string, amountInr: number, note?: string) => void;
  deleteFixedLineItem: (id: string) => void;
  addDailyExpense: (entry: Omit<DailyExpenseEntry, 'id' | 'createdAt'>) => void;
  deleteDailyExpense: (id: string) => void;
  getMonthlyLedgerSummary: (yearMonth?: string, todayStr?: string) => MonthlyLedgerSummary;
}

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      config: DEFAULT_BUDGET_CONFIG,
      liquidity: DEFAULT_LIQUIDITY_TARGETS,
      lockedRewards: DEFAULT_LOCKED_REWARDS,
      sundayAudits: [],
      salaryDayTransferDoneByMonth: {},
      fixedLineItems: DEFAULT_FIXED_LINE_ITEMS,
      dailyExpenses: [],

      updateConfig: (updates) => {
        set((state) => ({
          config: { ...state.config, ...updates },
        }));
      },

      updateLiquidity: (updates) => {
        set((state) => ({
          liquidity: { ...state.liquidity, ...updates },
        }));
      },

      toggleSalaryDayTransfer: (yearMonth) => {
        set((state) => ({
          salaryDayTransferDoneByMonth: {
            ...state.salaryDayTransferDoneByMonth,
            [yearMonth]: !state.salaryDayTransferDoneByMonth?.[yearMonth],
          },
        }));
      },

      logSundayAudit: (audit) => {
        set((state) => {
          const overPersonalCap = audit.personalUpiSpend > state.config.personalWeeklyCapInr;
          const entry: SundayBudgetAudit = {
            ...audit,
            id: crypto.randomUUID(),
            overPersonalCap,
            createdAt: new Date().toISOString(),
          };
          const filtered = state.sundayAudits.filter((a) => a.weekStartDate !== audit.weekStartDate);
          return {
            sundayAudits: [entry, ...filtered].sort((a, b) =>
              b.weekStartDate.localeCompare(a.weekStartDate)
            ),
          };
        });
      },

      deleteSundayAudit: (id) => {
        set((state) => ({
          sundayAudits: state.sundayAudits.filter((a) => a.id !== id),
        }));
      },

      getSummary: () => {
        const { config, liquidity } = get();
        return computeMonthlyBudgetSummary(config, liquidity);
      },

      resetBudgetToDefaults: () => {
        set({
          config: DEFAULT_BUDGET_CONFIG,
          liquidity: DEFAULT_LIQUIDITY_TARGETS,
          lockedRewards: DEFAULT_LOCKED_REWARDS,
          fixedLineItems: DEFAULT_FIXED_LINE_ITEMS,
        });
      },

      updateFixedLineItemAmount: (id, amountInr) => {
        const safeAmount = Math.max(0, Number(amountInr) || 0);
        set((state) => ({
          fixedLineItems: (state.fixedLineItems || DEFAULT_FIXED_LINE_ITEMS).map((item) =>
            item.id === id ? { ...item, amountInr: safeAmount } : item
          ),
        }));
      },

      addCustomFixedLineItem: (name, amountInr, note) => {
        if (!name.trim()) return;
        const newItem: MonthlyFixedItem = {
          id: crypto.randomUUID(),
          name: name.trim(),
          amountInr: Math.max(0, Number(amountInr) || 0),
          category: 'CUSTOM',
          isPrefilled: false,
          note: note?.trim() || 'Added by user',
        };
        set((state) => ({
          fixedLineItems: [...(state.fixedLineItems || DEFAULT_FIXED_LINE_ITEMS), newItem],
        }));
      },

      deleteFixedLineItem: (id) => {
        set((state) => ({
          fixedLineItems: (state.fixedLineItems || DEFAULT_FIXED_LINE_ITEMS).filter((item) => item.id !== id),
        }));
      },

      addDailyExpense: (entry) => {
        if (!entry.title.trim()) return;
        const newEntry: DailyExpenseEntry = {
          ...entry,
          title: entry.title.trim(),
          amountInr: Math.max(0, Number(entry.amountInr) || 0),
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          dailyExpenses: [newEntry, ...(state.dailyExpenses || [])].sort((a, b) =>
            b.date.localeCompare(a.date)
          ),
        }));
      },

      deleteDailyExpense: (id) => {
        set((state) => ({
          dailyExpenses: (state.dailyExpenses || []).filter((e) => e.id !== id),
        }));
      },

      getMonthlyLedgerSummary: (yearMonth, todayStr) => {
        const state = get();
        const ym = yearMonth || new Date().toISOString().slice(0, 7);
        const today = todayStr || new Date().toISOString().split('T')[0];
        return computeMonthlyLedgerSummary(
          state.config.monthlyInHandInr,
          state.fixedLineItems || DEFAULT_FIXED_LINE_ITEMS,
          state.dailyExpenses || [],
          ym,
          today
        );
      },
    }),
    {
      name: 'career-os-budget',
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (!persistedState || version < 2) {
          return {
            ...persistedState,
            fixedLineItems: persistedState?.fixedLineItems || DEFAULT_FIXED_LINE_ITEMS,
            dailyExpenses: persistedState?.dailyExpenses || [],
          };
        }
        return persistedState;
      },
    }
  )
);
