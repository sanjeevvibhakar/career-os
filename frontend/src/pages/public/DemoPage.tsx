import React from 'react';
import { Link } from 'react-router-dom';
import {
  Brain, Code, ShieldCheck, IndianRupee, Clock, CheckCircle2,
  Database, Server, Sparkles, ArrowRight, ExternalLink
} from 'lucide-react';

const SEEDED_FSRS_DEMO = [
  {
    problem: 'Longest Substring Without Repeating Characters',
    pattern: 'Sliding Window',
    difficulty: 4.35,
    stabilityDays: 6.4,
    retrievabilityPct: 89,
    nextReview: 'Due Today',
    mistakeNote: 'Forgot to advance left pointer monotonically past stale map index.',
  },
  {
    problem: 'Subarray Sum Equals K',
    pattern: 'Prefix Sum + HashMap',
    difficulty: 5.1,
    stabilityDays: 4.0,
    retrievabilityPct: 84,
    nextReview: 'Due Today',
    mistakeNote: 'Missed seeding prefixSum=0 with count=1 before iteration.',
  },
  {
    problem: 'Course Schedule II',
    pattern: 'Topological Sort (Kahn BFS)',
    difficulty: 5.8,
    stabilityDays: 11.2,
    retrievabilityPct: 94,
    nextReview: 'In 4 days',
    mistakeNote: 'Verified cycle detection when visitedCount < numCourses.',
  },
];

export const DemoPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#07090f] text-gray-100 p-4 sm:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Recruiter Banner */}
        <header className="p-6 rounded-2xl bg-gradient-to-r from-blue-950/60 via-[#0d1017] to-emerald-950/40 border border-blue-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-mono font-bold mb-2">
              <Sparkles size={13} />
              <span>ZERO-SIGNUP READ-ONLY LIVE DEMO (/demo)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Career OS — Sanjeev Vibhakar
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-2xl">
              Java / Spring Boot Backend Engineer who can also ship React & React Native.
              Pre-seeded read-only preview of FSRS DSA scheduling, daily habits, and 3-bucket budget telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/projects"
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200 flex items-center gap-1.5"
            >
              <span>Public Portfolio</span>
              <ExternalLink size={12} />
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white flex items-center gap-1.5"
            >
              <span>Owner Login</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </header>

        {/* Architecture & Interview Evidence Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10 space-y-1">
            <div className="text-blue-400 font-mono font-bold flex items-center gap-1.5">
              <Server size={14} /> Backend Stack
            </div>
            <div className="text-white font-bold">Java 25 LTS + Spring Boot 4.2</div>
            <div className="text-gray-400">Spring Security JWT, @Transactional, @Version optimistic locking</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10 space-y-1">
            <div className="text-purple-400 font-mono font-bold flex items-center gap-1.5">
              <Database size={14} /> Data & AI Vault
            </div>
            <div className="text-white font-bold">PostgreSQL + pgvector + Redis</div>
            <div className="text-gray-400">Flyway migrations, HNSW Mistake Vault, Spring AI 2.1 quiz generator</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10 space-y-1">
            <div className="text-emerald-400 font-mono font-bold flex items-center gap-1.5">
              <ShieldCheck size={14} /> Quality & DevOps
            </div>
            <div className="text-white font-bold">Testcontainers + Docker + k6</div>
            <div className="text-gray-400">Multi-stage Docker, Nginx Linux VM, Actuator/Prometheus, GitHub Actions CI</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0d1017] border border-white/10 space-y-1">
            <div className="text-amber-400 font-mono font-bold flex items-center gap-1.5">
              <Code size={14} /> Clients
            </div>
            <div className="text-white font-bold">React + TypeScript + React Native</div>
            <div className="text-gray-400">Offline-ready commute flashcards + 30-second mobile habit/budget logging</div>
          </div>
        </section>

        {/* Pre-seeded Demo Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* FSRS DSA Queue */}
          <section className="lg:col-span-7 p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Brain size={16} className="text-purple-400" />
                <span>Seeded FSRS Java DSA Queue & Mistake Vault</span>
              </h2>
              <span className="text-[11px] font-mono text-emerald-300">20–30% fewer redundant reviews</span>
            </div>

            <div className="space-y-3">
              {SEEDED_FSRS_DEMO.map((item) => (
                <div
                  key={item.problem}
                  className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-white">{item.problem}</span>
                      <span className="ml-2 px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 font-mono text-[10px]">
                        {item.pattern}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-amber-300 font-bold">
                      {item.nextReview}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 font-mono text-[11px] text-gray-400">
                    <span>Difficulty (D): <strong className="text-white">{item.difficulty}</strong></span>
                    <span>Stability (S): <strong className="text-white">{item.stabilityDays}d</strong></span>
                    <span>Retrievability (R): <strong className="text-emerald-400">{item.retrievabilityPct}%</strong></span>
                  </div>

                  <div className="p-2 rounded-lg bg-black/40 border border-white/5 text-[11px] text-gray-300">
                    <strong className="text-amber-300">Mistake Vault: </strong>
                    {item.mistakeNote}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Habits + Budget Demo */}
          <div className="lg:col-span-5 space-y-6">
            <section className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2.5">
                <Clock size={16} className="text-blue-400" />
                <span>Seeded Daily Operating Cadence</span>
              </h2>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span><strong>06:30–07:45:</strong> Breathwork + 06:35 fuel + Society Gym / Wed Mobility</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span><strong>08:15–10:15:</strong> Switch Engine Laptop Block (Java 25 / Spring Boot 4.2 / DSA)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span><strong>12:30–18:00:</strong> Strict TCS Office Wall (100% React / React Native + 17:55 shutdown note)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span><strong>20:30–21:15:</strong> Consolidation / Wed Zero-Guilt Spillover / MVD Mode</span>
                </li>
              </ul>
            </section>

            <section className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2.5">
                <IndianRupee size={16} className="text-emerald-400" />
                <span>Seeded Budget & Liquidity Telemetry</span>
              </h2>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[10px] text-gray-400">Flat + Utilities</div>
                  <div className="text-sm font-bold text-white">₹17,000 / mo</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="text-[10px] text-gray-400">Commute + Rapido</div>
                  <div className="text-sm font-bold text-white">₹2,800 / mo</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                  <div className="text-[10px] text-emerald-400">Buyout Float Target</div>
                  <div className="text-sm font-bold text-emerald-300">₹50,000 (Feb '27)</div>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-950/20 border border-blue-500/20">
                  <div className="text-[10px] text-blue-400">Deposit Recovery</div>
                  <div className="text-sm font-bold text-blue-300">₹36,000 target</div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
