import React, { useState, useMemo } from 'react';
import {
  IndianRupee, ShieldCheck, Lock, CheckCircle2, AlertTriangle,
  Wallet, PiggyBank, Calendar, Trash2, RotateCcw, Sparkles, Plus, Receipt
} from 'lucide-react';
import {
  useBudgetStore,
  computeDailyBreakdown,
  computeWeeklyRollup,
  type ExpenseCategory,
  type ExpenseEntryType,
} from '../../stores/budgetStore';
import { soundService } from '../../services/soundService';

const formatInr = (n: number) => {
  const rounded = Math.round(n * 100) / 100;
  const isInt = Math.abs(rounded - Math.round(rounded)) < 0.005;
  return `₹${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: isInt ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  FOOD_GROCERIES: 'Food & Groceries',
  COMMUTE_RAPIDO: 'Commute / Rapido',
  FLAT_SHARED: 'Flat Shared',
  PERSONAL_FUN: 'Personal / Fun',
  FAMILY: 'Family',
  HEALTH_MISC: 'Health / Misc',
};

export const BudgetPage: React.FC = () => {
  const {
    config,
    liquidity,
    lockedRewards,
    sundayAudits,
    salaryDayTransferDoneByMonth,
    fixedLineItems,
    dailyExpenses,
    updateConfig,
    updateLiquidity,
    toggleSalaryDayTransfer,
    logSundayAudit,
    deleteSundayAudit,
    getSummary,
    resetBudgetToDefaults,
    updateFixedLineItemAmount,
    addCustomFixedLineItem,
    deleteFixedLineItem,
    addDailyExpense,
    deleteDailyExpense,
    getMonthlyLedgerSummary,
  } = useBudgetStore();

  const [activeTab, setActiveTab] = useState<'DAILY_LEDGER' | 'FLOAT_AUDIT'>('DAILY_LEDGER');
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const currentMonthKey = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [entryFilter, setEntryFilter] = useState<'ALL' | ExpenseEntryType>('ALL');

  // Custom fixed monthly item form
  const [newFixedName, setNewFixedName] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('');
  const [newFixedNote, setNewFixedNote] = useState('');

  // Daily Calculator form (Travel, Food, repeatable Anything Else cards + Calculate Day Grand Total)
  interface DraftExtraCard {
    id: string;
    title: string;
    amount: string;
    type: ExpenseEntryType;
  }

  const [expDate, setExpDate] = useState(todayStr);
  const [travelAmount, setTravelAmount] = useState('');
  const [travelNote, setTravelNote] = useState('');
  const [foodAmount, setFoodAmount] = useState('');
  const [foodNote, setFoodNote] = useState('');
  const [extraCards, setExtraCards] = useState<DraftExtraCard[]>([
    { id: 'extra-1', title: '', amount: '', type: 'DAILY' },
  ]);
  const [dayGrandTotalCalculated, setDayGrandTotalCalculated] = useState<boolean>(false);

  const summary = getSummary();
  const ledger = getMonthlyLedgerSummary(selectedMonth, expDate);
  const daySummary = useMemo(
    () => computeDailyBreakdown(fixedLineItems || [], dailyExpenses || [], expDate),
    [fixedLineItems, dailyExpenses, expDate]
  );
  const weeklyRollup = useMemo(
    () => computeWeeklyRollup(fixedLineItems || [], dailyExpenses || [], selectedMonth),
    [fixedLineItems, dailyExpenses, selectedMonth]
  );
  const salarySplitDone = Boolean(salaryDayTransferDoneByMonth?.[currentMonthKey]);

  const draftExtrasTotal = useMemo(
    () => extraCards.reduce((sum, c) => sum + Math.max(0, Number(c.amount) || 0), 0),
    [extraCards]
  );
  const draftTotalVariable =
    (Math.max(0, Number(travelAmount) || 0)) +
    (Math.max(0, Number(foodAmount) || 0)) +
    draftExtrasTotal;

  const filteredMonthExpenses = useMemo(() => {
    return (dailyExpenses || []).filter((e) => {
      const matchMonth = e.date.startsWith(selectedMonth);
      const matchType = entryFilter === 'ALL' || e.type === entryFilter;
      return matchMonth && matchType;
    });
  }, [dailyExpenses, selectedMonth, entryFilter]);

  const handleAddExtraCard = () => {
    setExtraCards((prev) => [
      ...prev,
      { id: `extra-${Date.now()}-${prev.length + 1}`, title: '', amount: '', type: 'DAILY' },
    ]);
  };

  const handleUpdateExtraCard = (id: string, updates: Partial<DraftExtraCard>) => {
    setExtraCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const handleRemoveExtraCard = (id: string) => {
    setExtraCards((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  const handleAddCustomFixed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFixedName.trim()) return;
    addCustomFixedLineItem(newFixedName, Number(newFixedAmount) || 0, newFixedNote);
    soundService.playCheckSound();
    setNewFixedName('');
    setNewFixedAmount('');
    setNewFixedNote('');
  };

  const handleCalculateAndSaveDay = (e: React.FormEvent) => {
    e.preventDefault();
    const tAmt = Math.max(0, Number(travelAmount) || 0);
    const fAmt = Math.max(0, Number(foodAmount) || 0);

    if (tAmt > 0) {
      addDailyExpense({
        date: expDate,
        title: travelNote.trim() || 'Daily Travel / Metro / Rapido',
        amountInr: tAmt,
        type: 'DAILY',
        category: 'COMMUTE_RAPIDO',
      });
    }
    if (fAmt > 0) {
      addDailyExpense({
        date: expDate,
        title: foodNote.trim() || 'Daily Food / Tea / Groceries',
        amountInr: fAmt,
        type: 'DAILY',
        category: 'FOOD_GROCERIES',
      });
    }

    extraCards.forEach((card) => {
      const amt = Math.max(0, Number(card.amount) || 0);
      if (amt > 0 || card.title.trim()) {
        addDailyExpense({
          date: expDate,
          title: card.title.trim() || (card.type === 'OCCASIONAL' ? 'Occasional Spend' : 'Other Daily Spend'),
          amountInr: amt,
          type: card.type,
          category: card.type === 'OCCASIONAL' ? 'HEALTH_MISC' : 'PERSONAL_FUN',
        });
      }
    });

    soundService.playCheckSound();
    setDayGrandTotalCalculated(true);
    setTravelAmount('');
    setTravelNote('');
    setFoodAmount('');
    setFoodNote('');
    setExtraCards([{ id: `extra-${Date.now()}`, title: '', amount: '', type: 'DAILY' }]);
  };

  // 5-Minute Sunday 3-Number Audit state
  const defaultWeekStart = useMemo(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(d.setDate(diff));
    return mon.toISOString().split('T')[0];
  }, []);

  const [weekStartDate, setWeekStartDate] = useState(defaultWeekStart);
  const [sharedFlatBills, setSharedFlatBills] = useState<number>(1100);
  const [commuteSpend, setCommuteSpend] = useState<number>(650);
  const [personalUpiSpend, setPersonalUpiSpend] = useState<number>(1050);
  const [auditNotes, setAuditNotes] = useState('');

  const handleSaveAudit = (e: React.FormEvent) => {
    e.preventDefault();
    logSundayAudit({
      weekStartDate,
      sharedFlatBills: Number(sharedFlatBills) || 0,
      commuteSpend: Number(commuteSpend) || 0,
      personalUpiSpend: Number(personalUpiSpend) || 0,
      notes: auditNotes.trim(),
    });
    soundService.playCheckSound();
    setAuditNotes('');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 font-sans text-gray-100">
      {/* Header */}
      <header className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0d1017] to-blue-950/30 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-mono font-bold border border-emerald-500/30 mb-1.5">
            <Wallet size={12} />
            <span>Kristal Citrine Flat • ₹50k Financial Operating System</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Monthly Budget, Buyout Float & Sunday Audit
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Liquidity first: recover ₹36k flat setup + build ₹50k TCS Notice Buyout Float by Feb 2027. Zero EMIs on ₹50k.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={() => {
              toggleSalaryDayTransfer(currentMonthKey);
              soundService.playCheckSound();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              salarySplitDone
                ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                : 'bg-blue-600 hover:bg-blue-500 border-blue-500 text-white'
            }`}
          >
            <CheckCircle2 size={14} />
            <span>
              {salarySplitDone
                ? `Salary-Day Split Done (${currentMonthKey})`
                : `Mark Salary-Day Split (${currentMonthKey})`}
            </span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset monthly budget buckets to defaults?')) {
                resetBudgetToDefaults();
              }
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white cursor-pointer"
            title="Reset budget defaults"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </header>

      {/* Top Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
        <button
          type="button"
          onClick={() => setActiveTab('DAILY_LEDGER')}
          className={`px-4 py-2 rounded-xl font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'DAILY_LEDGER'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-[#0d1017] text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <Receipt size={14} />
          <span>1. Daily Expenses &amp; Monthly Total</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('FLOAT_AUDIT')}
          className={`px-4 py-2 rounded-xl font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'FLOAT_AUDIT'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-[#0d1017] text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <PiggyBank size={14} />
          <span>2. Buyout Float, Buckets &amp; Sunday Audit</span>
        </button>
      </div>

      {activeTab === 'DAILY_LEDGER' && (
        <div className="space-y-6">
          {/* ========================================================= */}
          {/* SECTION 1: DAILY EXPENSE CALCULATOR (PER-DAY RENT + DAY GRAND TOTAL) */}
          {/* ========================================================= */}
          <section className="p-5 rounded-2xl bg-[#0d1017] border border-emerald-500/25 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase text-emerald-400">
                  Section 1 • Daily Expense Calculator
                </div>
                <h2 className="text-lg font-black text-white mt-0.5">
                  Per-Day Flat Share + Travel, Food &amp; Anything Else
                </h2>
                <p className="text-xs text-gray-400">
                  Exact 30-day per-day amounts (`÷ 30`) for Flat Rent, Cook+Maid, Water &amp; Appliances + today&apos;s Travel, Food &amp; Anything Else cards.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-400 font-mono">Date:</span>
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => {
                    setExpDate(e.target.value);
                    setSelectedMonth(e.target.value.slice(0, 7));
                    setDayGrandTotalCalculated(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-white font-mono"
                />
              </div>
            </div>

            {/* Exact Per-Day (÷ 30) Flat Rent, Cook, Maid, Water & Appliances Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-gray-400">Flat Rent ÷ 30</div>
                <div className="text-base font-black text-white font-mono mt-1">
                  {formatInr(ledger.dailyFlatRentOnlyInr)}/day
                </div>
                <div className="text-[11px] text-gray-500">₹8,500 ÷ 30 days</div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-gray-400">Cook + Maid ÷ 30</div>
                <div className="text-base font-black text-blue-300 font-mono mt-1">
                  {formatInr(ledger.dailyCookMaidInr)}/day
                </div>
                <div className="text-[11px] text-gray-500">₹2,600 ÷ 30 days</div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-gray-400">Water + Appl. ÷ 30</div>
                <div className="text-base font-black text-cyan-300 font-mono mt-1">
                  {formatInr(ledger.dailyWaterInr + ledger.dailyAppliancesInr)}/day
                </div>
                <div className="text-[11px] text-gray-500">
                  Water {formatInr(ledger.dailyWaterInr)} + Wash/Pur {formatInr(ledger.dailyAppliancesInr)}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-gray-400">All Monthly Basics ÷ 30</div>
                <div className="text-base font-black text-purple-300 font-mono mt-1">
                  {formatInr(daySummary.dailyFixedShareInr)}/day
                </div>
                <div className="text-[11px] text-gray-500">{formatInr(ledger.fixedBasicsTotalInr)} ÷ 30 days</div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/35 col-span-2 sm:col-span-1">
                <div className="text-[10px] font-mono uppercase text-emerald-400">Day Grand Total ({expDate})</div>
                <div className="text-lg font-black text-emerald-300 font-mono mt-1">
                  {formatInr(daySummary.dayGrandTotalInr + draftTotalVariable)}
                </div>
                <div className="text-[11px] text-emerald-200/70">
                  Fixed {formatInr(daySummary.dailyFixedShareInr)} + Var {formatInr(daySummary.variableTotalInr + draftTotalVariable)}
                </div>
              </div>
            </div>

            {/* Write Travel, Food, & Multiple Anything Else Cards + Calculate Day Grand Total Button */}
            <form onSubmit={handleCalculateAndSaveDay} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <label className="font-bold text-blue-300 block">1. Travel Expense (₹)</label>
                  <input
                    type="number"
                    value={travelAmount}
                    onChange={(e) => setTravelAmount(e.target.value)}
                    placeholder="e.g. 85 (Metro / Rapido)"
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white font-mono"
                  />
                  <input
                    type="text"
                    value={travelNote}
                    onChange={(e) => setTravelNote(e.target.value)}
                    placeholder="Note (e.g. Purple Line + Rapido)"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-gray-200"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <label className="font-bold text-emerald-300 block">2. Food / Tea / Groceries (₹)</label>
                  <input
                    type="number"
                    value={foodAmount}
                    onChange={(e) => setFoodAmount(e.target.value)}
                    placeholder="e.g. 160 (Fruits / Curd / Tea)"
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white font-mono"
                  />
                  <input
                    type="text"
                    value={foodNote}
                    onChange={(e) => setFoodNote(e.target.value)}
                    placeholder="Note (e.g. Eggs, bananas, coffee)"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-gray-200"
                  />
                </div>
              </div>

              {/* Dynamic Repeatable Anything Else Cards */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">
                    3. Anything Else Bought / Done ({extraCards.length} {extraCards.length === 1 ? 'card' : 'cards'} • {formatInr(draftExtrasTotal)})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddExtraCard}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Add Another Item Card</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {extraCards.map((card, idx) => (
                    <div
                      key={card.id}
                      className="p-3.5 rounded-xl bg-white/[0.02] border border-amber-500/20 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-amber-200 text-[11px]">
                          Item #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1 font-mono text-[10px]">
                          {(['DAILY', 'OCCASIONAL'] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => handleUpdateExtraCard(card.id, { type: t })}
                              className={`px-2 py-0.5 rounded border cursor-pointer ${
                                card.type === t
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-bold'
                                  : 'bg-black/30 border-white/10 text-gray-400'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                          {extraCards.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveExtraCard(card.id)}
                              className="ml-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                              title="Remove card"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="number"
                        value={card.amount}
                        onChange={(e) => handleUpdateExtraCard(card.id, { amount: e.target.value })}
                        placeholder="₹ Amount (e.g. 350)"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white font-mono"
                      />
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => handleUpdateExtraCard(card.id, { title: e.target.value })}
                        placeholder="What did you buy/do? (e.g. Haircut)"
                        className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-gray-200"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="text-xs text-gray-300 font-mono">
                  Saved on {expDate}: Travel <strong>{formatInr(daySummary.travelTotalInr)}</strong> • Food <strong>{formatInr(daySummary.foodTotalInr)}</strong> • Other/Occasional <strong>{formatInr(daySummary.otherDailyTotalInr)}</strong> • Saved Day Total = <strong className="text-emerald-300">{formatInr(daySummary.dayGrandTotalInr)}</strong>
                  {dayGrandTotalCalculated && (
                    <span className="ml-2 text-emerald-400 font-bold">✓ Added to Weekly &amp; Monthly Total</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shrink-0 shadow-md"
                >
                  Calculate &amp; Save Day Grand Total
                </button>
              </div>
            </form>

            {/* Recorded Items for Selected Date */}
            {daySummary.entries.length > 0 && (
              <div className="pt-3 border-t border-white/5 space-y-2 text-xs">
                <div className="font-mono text-[11px] text-gray-400 uppercase">
                  Recorded on {expDate} ({daySummary.entries.length} items)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {daySummary.entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2.5 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{entry.title}</div>
                        <div className="text-[10px] font-mono text-gray-400">
                          {EXPENSE_CATEGORY_LABELS[entry.category]} • {entry.type}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-emerald-300">{formatInr(entry.amountInr)}</span>
                        <button
                          type="button"
                          onClick={() => deleteDailyExpense(entry.id)}
                          className="p-1 text-gray-500 hover:text-rose-400 cursor-pointer"
                          title="Delete item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* ========================================================= */}
          {/* SECTION 2: WEEKLY & MONTHLY CALCULATOR ROLL-UP */}
          {/* ========================================================= */}
          <section className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase text-blue-400">
                  Section 2 • Weekly &amp; Monthly Calculator
                </div>
                <h2 className="text-lg font-black text-white mt-0.5">
                  Weekly Roll-Up &amp; Monthly Grand Total ({selectedMonth})
                </h2>
                <p className="text-xs text-gray-400">
                  Every daily and occasional record automatically rolls into weekly buckets and your full Monthly Grand Total.
                </p>
              </div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-xs"
                aria-label="Select month for calculator"
              />
            </div>

            {/* Monthly Grand Total Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-gray-400">Prefilled + Custom Basics</div>
                <div className="text-lg font-black text-white font-mono mt-1">
                  {formatInr(ledger.fixedBasicsTotalInr)}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">Full-month rent, cook, maid, bills</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-blue-500/25">
                <div className="text-[10px] font-mono uppercase text-blue-400">All Daily Records</div>
                <div className="text-lg font-black text-blue-300 font-mono mt-1">
                  {formatInr(ledger.dailyExpensesTotalInr)}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">Sum across all weeks</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-amber-500/25">
                <div className="text-[10px] font-mono uppercase text-amber-400">Occasional Expenditure</div>
                <div className="text-lg font-black text-amber-300 font-mono mt-1">
                  {formatInr(ledger.occasionalTotalInr)}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">One-offs, medical, gifts</div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/35">
                <div className="text-[10px] font-mono uppercase text-purple-300">Monthly Grand Total</div>
                <div className="text-lg font-black text-white font-mono mt-1">
                  {formatInr(ledger.monthlyGrandTotalInr)}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">Basics + Daily + Occasional</div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/35 col-span-2 lg:col-span-1">
                <div className="text-[10px] font-mono uppercase text-emerald-400">Remaining ({ledger.savingsRatePct}%)</div>
                <div className={`text-lg font-black font-mono mt-1 ${ledger.remainingBalanceInr >= 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
                  {formatInr(ledger.remainingBalanceInr)}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">From {formatInr(ledger.incomeInr)} income</div>
              </div>
            </div>

            {/* Weekly Roll-Up Strip */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold text-gray-300 uppercase">
                Weekly Breakdown ({selectedMonth})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
                {weeklyRollup.map((w) => (
                  <div
                    key={w.weekNumber}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1"
                  >
                    <div className="font-mono font-bold text-blue-300">{w.label}</div>
                    <div className="text-sm font-black text-white font-mono">
                      {formatInr(w.weeklyVariableTotalInr)} <span className="text-[10px] font-normal text-gray-400">var</span>
                    </div>
                    <div className="text-[11px] text-gray-400 font-mono">
                      Daily: {formatInr(w.dailyVariableInr)} • Occ: {formatInr(w.occasionalInr)}
                    </div>
                    <div className="text-[10px] text-gray-500 font-mono">
                      Incl. fixed share: {formatInr(w.weeklyWithFixedShareInr)} ({w.daysLoggedCount}d)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Prefilled Basics + Editable Placeholders + Custom Add */}
            <section className="lg:col-span-6 p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white">Monthly Basics &amp; Editable Placeholders</h2>
                  <p className="text-[11px] text-gray-400">
                    Flat rent, cook, maid, water &amp; appliances prefilled; fill placeholders or add your own lines.
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-300">
                  {formatInr(ledger.fixedBasicsTotalInr)}
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 text-xs">
                {(fixedLineItems || []).map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      item.isPrefilled
                        ? 'bg-white/[0.02] border-white/10'
                        : 'bg-blue-950/15 border-blue-500/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate flex items-center gap-2">
                        <span>{item.name}</span>
                        {item.isPrefilled && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-300">
                            Prefilled
                          </span>
                        )}
                      </div>
                      {item.note && <div className="text-[11px] text-gray-400 truncate">{item.note}</div>}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-gray-500 font-mono">₹</span>
                      <input
                        type="number"
                        value={item.amountInr === 0 && item.placeholderAmountInr ? '' : item.amountInr}
                        placeholder={item.placeholderAmountInr ? String(item.placeholderAmountInr) : '0'}
                        onChange={(e) => updateFixedLineItemAmount(item.id, Number(e.target.value) || 0)}
                        className="w-24 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white font-mono text-right"
                      />
                      {item.category === 'CUSTOM' && (
                        <button
                          type="button"
                          onClick={() => deleteFixedLineItem(item.id)}
                          className="p-1 text-gray-500 hover:text-rose-400 cursor-pointer"
                          title="Remove custom item"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Custom Monthly Item */}
              <form onSubmit={handleAddCustomFixed} className="pt-3 border-t border-white/5 space-y-2 text-xs">
                <div className="font-bold text-gray-300 flex items-center gap-1.5">
                  <Plus size={13} className="text-blue-400" />
                  <span>Add Custom Monthly Expense Item</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={newFixedName}
                    onChange={(e) => setNewFixedName(e.target.value)}
                    placeholder="e.g. Mobile Recharge / Cult / Whey"
                    className="sm:col-span-6 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white"
                    required
                  />
                  <input
                    type="number"
                    value={newFixedAmount}
                    onChange={(e) => setNewFixedAmount(e.target.value)}
                    placeholder="₹ Amount"
                    className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white font-mono"
                    required
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                  >
                    + Add Line
                  </button>
                </div>
              </form>
            </section>

            {/* Right: All Recorded Monthly Entries */}
            <section className="lg:col-span-6 p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white">All Monthly Recorded Entries ({selectedMonth})</h2>
                  <p className="text-[11px] text-gray-400">
                    Filter across daily spends and occasional expenditures.
                  </p>
                </div>
                <span className="text-xs font-mono text-gray-400">{filteredMonthExpenses.length} entries</span>
              </div>

              {/* Filter Pills */}
              <div className="flex gap-1.5 text-xs font-mono">
                {(['ALL', 'DAILY', 'OCCASIONAL'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setEntryFilter(f)}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                      entryFilter === f
                        ? 'bg-blue-600 text-white border-blue-500 font-bold'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Entries List */}
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 text-xs">
                {filteredMonthExpenses.length === 0 ? (
                  <p className="text-center text-gray-500 font-mono py-8">
                    No {entryFilter === 'ALL' ? '' : entryFilter.toLowerCase() + ' '}expenses logged for {selectedMonth} yet. Use Section 1 above to calculate &amp; save your day!
                  </p>
                ) : (
                  filteredMonthExpenses.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white truncate">{entry.title}</span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                            entry.type === 'OCCASIONAL'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-blue-500/20 text-blue-300'
                          }`}>
                            {entry.type}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                          {entry.date} • {EXPENSE_CATEGORY_LABELS[entry.category]}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-white">{formatInr(entry.amountInr)}</span>
                        <button
                          type="button"
                          onClick={() => deleteDailyExpense(entry.id)}
                          className="p-1 text-gray-500 hover:text-rose-400 cursor-pointer"
                          title="Delete expense"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'FLOAT_AUDIT' && (
        <div className="space-y-6">

      {/* Top KPI Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10">
          <div className="text-[10px] font-mono uppercase text-gray-400">Monthly In-Hand</div>
          <div className="text-xl font-black text-white font-mono mt-1">
            {formatInr(summary.monthlyInHandInr)}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">
            After Family Support: {formatInr(summary.spendableAfterFamilyInr)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10">
          <div className="text-[10px] font-mono uppercase text-gray-400">Planned Living + Family</div>
          <div className="text-xl font-black text-amber-300 font-mono mt-1">
            {formatInr(summary.totalMonthlyExpensesInr)}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">
            Includes ₹1,000 Rapido & ₹1,350 Insurance
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0d1017] border border-emerald-500/25">
          <div className="text-[10px] font-mono uppercase text-emerald-400">Net Savings & Float</div>
          <div className="text-xl font-black text-emerald-300 font-mono mt-1">
            {formatInr(summary.netMonthlySavingsInr)}
          </div>
          <div className="text-[11px] text-emerald-400/80 font-mono mt-0.5">
            {summary.savingsRatePct}% savings rate
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0d1017] border border-blue-500/25">
          <div className="text-[10px] font-mono uppercase text-blue-400">Personal Weekly Cap</div>
          <div className="text-xl font-black text-blue-300 font-mono mt-1">
            {formatInr(config.personalWeeklyCapInr)}/wk
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            {formatInr(config.personalMonthlyCapInr)}/mo guilt-free cap
          </div>
        </div>
      </section>

      {/* Liquidity First Progress Bars */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <PiggyBank size={16} className="text-blue-400" />
                <span>1. Flat Deposit & Setup Recovery</span>
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Recover ₹33k refundable deposit + ₹3k setup hit first
              </p>
            </div>
            <span className="text-sm font-mono font-black text-blue-300">
              {summary.depositRecoveryPct}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${summary.depositRecoveryPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-mono text-gray-300">
              {formatInr(liquidity.depositRecoveredInr)} / {formatInr(liquidity.depositRecoveryTargetInr)}
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={liquidity.depositRecoveredInr}
                onChange={(e) => updateLiquidity({ depositRecoveredInr: Math.max(0, Number(e.target.value)) })}
                className="w-28 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white font-mono text-xs"
                aria-label="Flat deposit recovered amount"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0d1017] border border-emerald-500/20 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-400" />
                <span>2. Notice Buyout & Emergency Float (By Feb 2027)</span>
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Separate ₹50,000 float to self-fund early TCS release on Basic pay
              </p>
            </div>
            <span className="text-sm font-mono font-black text-emerald-300">
              {summary.buyoutFloatPct}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${summary.buyoutFloatPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-mono text-gray-300">
              {formatInr(liquidity.buyoutFloatSavedInr)} / {formatInr(liquidity.buyoutFloatTargetInr)}
            </span>
            <input
              type="number"
              value={liquidity.buyoutFloatSavedInr}
              onChange={(e) => updateLiquidity({ buyoutFloatSavedInr: Math.max(0, Number(e.target.value)) })}
              className="w-28 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white font-mono text-xs"
              aria-label="Notice buyout float saved amount"
            />
          </div>
        </div>
      </section>

      {/* Main Split: Monthly Buckets + 5-Min Sunday Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Editable Monthly Buckets */}
        <section className="lg:col-span-7 p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <IndianRupee size={15} className="text-emerald-400" />
              <span>Monthly Allocation Buckets</span>
            </h2>
            <span className="text-[11px] font-mono text-gray-400">Editable live</span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                key: 'monthlyInHandInr' as const,
                label: 'Monthly In-Hand Income',
                note: 'Base take-home salary',
                value: config.monthlyInHandInr,
              },
              {
                key: 'familySupportInr' as const,
                label: 'Family Support (Upfront Fixed Line)',
                note: 'Deducted upfront before calculating net investable surplus',
                value: config.familySupportInr,
                highlight: true,
              },
              {
                key: 'fixedFlatShareInr' as const,
                label: 'Fixed Flat Share (Kristal Citrine)',
                note: 'Rent+Maint ₹8,500 + Cook/Maid ₹2,600 + Appliances ₹600 + Water ₹800',
                value: config.fixedFlatShareInr,
              },
              {
                key: 'sharedUtilitiesGroceriesInr' as const,
                label: 'Shared Utilities + Groceries',
                note: 'Weekly groceries /3 + electricity + Wi-Fi + gas',
                value: config.sharedUtilitiesGroceriesInr,
              },
              {
                key: 'commuteMetroInr' as const,
                label: 'Commute (Purple Line Metro)',
                note: 'Daily office metro pass/card',
                value: config.commuteMetroInr,
              },
              {
                key: 'commuteRapidoBufferInr' as const,
                label: 'Monsoon & Interview-Day Rapido Buffer',
                note: 'Saves 30m walk on 09:30–11:30 AM interview days',
                value: config.commuteRapidoBufferInr,
              },
              {
                key: 'insuranceBufferInr' as const,
                label: 'Personal Health / Term Insurance Buffer',
                note: '₹1,200–₹1,500 zero-coverage-gap protection during switch',
                value: config.insuranceBufferInr,
              },
              {
                key: 'gymInr' as const,
                label: 'Gym (Kristal Citrine Society Amenities)',
                note: 'Covered by society amenities (₹0)',
                value: config.gymInr,
              },
              {
                key: 'personalMonthlyCapInr' as const,
                label: 'Personal / Brother Visits / Fun Cap',
                note: 'Guilt-free cap (~₹1,250/week)',
                value: config.personalMonthlyCapInr,
              },
            ].map((item) => (
              <div
                key={item.key}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  item.highlight
                    ? 'bg-blue-950/20 border-blue-500/30'
                    : 'bg-white/[0.02] border-white/5'
                }`}
              >
                <div>
                  <div className="font-bold text-white">{item.label}</div>
                  <div className="text-[11px] text-gray-400">{item.note}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-gray-500 font-mono">₹</span>
                  <input
                    type="number"
                    value={item.value}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      if (item.key === 'personalMonthlyCapInr') {
                        updateConfig({
                          personalMonthlyCapInr: val,
                          personalWeeklyCapInr: Math.round(val / 4),
                        });
                      } else {
                        updateConfig({ [item.key]: val });
                      }
                    }}
                    className="w-28 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white font-mono text-right"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: 5-Minute Sunday 3-Number Audit + Locked Post-Switch Rewards */}
        <div className="lg:col-span-5 space-y-6">
          {/* Sunday 3-Number Audit */}
          <section className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar size={15} className="text-purple-400" />
                <span>5-Minute Sunday 3-Number Audit</span>
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Track only 3 weekly numbers every Sunday (20:00–20:45). Flags automatically if Personal UPI exceeds {formatInr(config.personalWeeklyCapInr)}/wk.
              </p>
            </div>

            <form onSubmit={handleSaveAudit} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Week Starting (Monday):</label>
                <input
                  type="date"
                  value={weekStartDate}
                  onChange={(e) => setWeekStartDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-gray-400 text-[11px] mb-1">1. Flat/Groceries</label>
                  <input
                    type="number"
                    value={sharedFlatBills}
                    onChange={(e) => setSharedFlatBills(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-[11px] mb-1">2. Commute</label>
                  <input
                    type="number"
                    value={commuteSpend}
                    onChange={(e) => setCommuteSpend(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-[11px] mb-1">3. Personal UPI</label>
                  <input
                    type="number"
                    value={personalUpiSpend}
                    onChange={(e) => setPersonalUpiSpend(Number(e.target.value))}
                    className={`w-full px-2.5 py-1.5 rounded-lg bg-white/5 border font-mono ${
                      personalUpiSpend > config.personalWeeklyCapInr
                        ? 'border-amber-500 text-amber-300'
                        : 'border-white/10 text-white'
                    }`}
                  />
                </div>
              </div>

              {personalUpiSpend > config.personalWeeklyCapInr && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-2 text-[11px]">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>
                    Personal UPI exceeds {formatInr(config.personalWeeklyCapInr)}/wk cap — review impulse spends.
                  </span>
                </div>
              )}

              <div>
                <input
                  type="text"
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  placeholder="Optional 1-line note (e.g. Rapido used for interview)"
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors cursor-pointer"
              >
                Save Weekly 3-Number Audit
              </button>
            </form>

            {/* Audit History */}
            <div className="space-y-2 pt-2 border-t border-white/5 max-h-56 overflow-y-auto">
              {sundayAudits.length === 0 ? (
                <p className="text-[11px] text-gray-500 font-mono text-center py-2">
                  No Sunday audits logged yet. Log your first 3-number check this Sunday.
                </p>
              ) : (
                sundayAudits.map((audit) => (
                  <div
                    key={audit.id}
                    className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-mono font-bold text-gray-200 flex items-center gap-2">
                        <span>Week of {audit.weekStartDate}</span>
                        {audit.overPersonalCap && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                            Over UPI Cap
                          </span>
                        )}
                      </div>
                      <div className="text-gray-400 font-mono mt-0.5">
                        Flat {formatInr(audit.sharedFlatBills)} • Commute {formatInr(audit.commuteSpend)} • Personal {formatInr(audit.personalUpiSpend)}
                      </div>
                      {audit.notes && <div className="text-gray-500 mt-0.5">{audit.notes}</div>}
                    </div>
                    <button
                      onClick={() => deleteSundayAudit(audit.id)}
                      className="text-gray-500 hover:text-rose-400 p-1 cursor-pointer"
                      title="Delete audit"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Locked Post-Switch Milestones */}
          <section className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock size={15} className="text-amber-400" />
              <span>Locked Post-Switch Rewards (Zero EMIs on ₹50k)</span>
            </h2>
            <div className="space-y-2.5">
              {lockedRewards.map((reward) => (
                <div
                  key={reward.id}
                  className="p-3 rounded-xl bg-amber-950/15 border border-amber-500/20 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-amber-200 flex items-center gap-1.5">
                      <Sparkles size={12} />
                      <span>{reward.title}</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{reward.unlockCondition}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold shrink-0">
                    LOCKED
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
