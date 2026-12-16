import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WORKOUT_ROUTINES, type WorkoutRoutine, type ExerciseDefinition } from '../data/gymData';

interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  whatBuilt: string;
  whatLearned: string;
  whatConfused: string;
  bugEncountered: string;
  revisitTopic: string;
  mood: 'GREAT' | 'GOOD' | 'OKAY' | 'LOW' | 'BAD';
  energyLevel: number; // 1-5
  createdAt: string;
}

interface CommunicationLog {
  id: string;
  date: string;
  type: 'SPEAKING' | 'WRITING' | 'TECHNICAL_EXPLANATION' | 'WORKPLACE';
  topic: string;
  durationMinutes: number;
  notes: string;
  rating: number; // 1-5
  createdAt: string;
  wpm?: number;
  audioDurationSec?: number;
  score?: number;
  fillersCount?: number;
}

export interface CompletedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface CompletedExercise {
  exerciseId: string;
  exerciseName: string;
  targetMuscle?: string;
  completed: boolean;
  sets: CompletedSet[];
}

export interface GymSession {
  id: string;
  date: string;
  type: string;
  completed: boolean;
  durationMinutes: number;
  notes: string;
  exercises?: CompletedExercise[];
  totalVolumeKg?: number;
}

export interface ScheduleBlock {
  time: string;
  activity: string;
  category: 'work' | 'study' | 'gym' | 'rest' | 'personal';
  rule?: string;
}

export interface DailyMindfulnessLog {
  date: string; // YYYY-MM-DD
  morningBreathworkDone: boolean; // 06:30 10m breathwork + zero phone 60m
  preWorkoutFuelDone: boolean; // 06:35 banana + almonds / black coffee
  afternoonResetDone: boolean; // 15:45 eye & breathing reset
  wednesdayMobilityDone: boolean; // Wed 20m neck/thoracic/wrist mobility
  digitalSunsetDone: boolean; // 22:15 phone off bed
  tcsShutdownNote: string; // 17:55 exact next React/office step
  eveningWin: string; // 22:30 3-line shutdown #1
  eveningLesson: string; // 22:30 3-line shutdown #2
  tomorrowPriority: string; // 22:30 3-line shutdown #3
  updatedAt: string;
}

interface DailyState {
  journals: JournalEntry[];
  communications: CommunicationLog[];
  gymSessions: GymSession[];
  schedule: Record<string, ScheduleBlock[]>; // dayOfWeek -> blocks
  mindfulnessLogs: Record<string, DailyMindfulnessLog>;
  mvdModeByDate: Record<string, boolean>;
  
  // Journal actions
  saveJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  getJournalByDate: (date: string) => JournalEntry | undefined;
  getRecentJournals: (limit: number) => JournalEntry[];
  
  // Communication actions
  saveCommunication: (log: Omit<CommunicationLog, 'id' | 'createdAt'>) => void;
  getRecentCommunications: (limit: number) => CommunicationLog[];
  
  // Gym actions
  saveGymSession: (session: Omit<GymSession, 'id'>) => void;
  getGymByMonth: (yearMonth: string) => GymSession[]; // '2026-10'
  workoutRoutines: WorkoutRoutine[];
  updateWorkoutRoutine: (routineId: string, updates: Partial<WorkoutRoutine>) => void;
  updateExerciseInRoutine: (routineId: string, exerciseId: string, updates: Partial<ExerciseDefinition>) => void;
  addExerciseToRoutine: (routineId: string, exercise: ExerciseDefinition) => void;
  removeExerciseFromRoutine: (routineId: string, exerciseId: string) => void;
  resetRoutinesToDefaults: () => void;
  
  // Schedule actions
  updateSchedule: (dayOfWeek: string, blocks: ScheduleBlock[]) => void;
  getScheduleForDay: (dayOfWeek: string) => ScheduleBlock[];
  resetAllScheduleToDefaults: () => void;

  // Mindfulness & MVD actions
  saveMindfulnessLog: (date: string, updates: Partial<Omit<DailyMindfulnessLog, 'date' | 'updatedAt'>>) => void;
  getMindfulnessLog: (date: string) => DailyMindfulnessLog;
  toggleMvdMode: (date: string) => void;
  isMvdMode: (date: string) => boolean;
}

const createWeekdayBlocks = (opts: {
  gymActivity: string;
  gymRule: string;
  morningDeepWork: string;
  morningRule: string;
  eveningDeepWork: string;
  eveningRule: string;
}): ScheduleBlock[] => [
  {
    time: '06:30-06:45',
    activity: 'Mindfulness #1 + Pre-Workout Fuel (06:35)',
    category: 'rest',
    rule: 'Water, balcony sunlight, 10m breathwork. Zero phone for 60m. Eat banana + 5-6 almonds or black coffee at 06:35.',
  },
  {
    time: '06:45-07:45',
    activity: opts.gymActivity,
    category: 'gym',
    rule: opts.gymRule,
  },
  {
    time: '07:45-08:15',
    activity: 'High-Protein Breakfast + Pack Tiffin',
    category: 'personal',
    rule: 'Eat cook’s meal mindfully (no screens). Prioritize protein (eggs/paneer/soya/curd/chicken).',
  },
  {
    time: '08:15-10:15',
    activity: opts.morningDeepWork,
    category: 'study',
    rule: opts.morningRule,
  },
  {
    time: '10:15-11:00',
    activity: 'Buffer, Tidy Flat & Workplace Prep',
    category: 'personal',
    rule: 'Rest, pack bag, leave calm at 11:00 AM.',
  },
  {
    time: '11:00-12:15',
    activity: 'Commute Outbound: 30m Walk + 40m Metro',
    category: 'personal',
    rule: '30m screen-free walk; 40m Purple Line offline flashcards / Linux / system design notes.',
  },
  {
    time: '12:30-18:00',
    activity: 'TCS Office: 100% Work & React / React Native (17:55 Shutdown Note)',
    category: 'work',
    rule: 'Zero DSA/Java at office. 14:00 screen-free lunch + 10m walk, 15:45 reset, 17:55 write tomorrow’s next React step.',
  },
  {
    time: '18:00-19:15',
    activity: 'Commute Inbound: 40m Metro + 30m Transition Walk',
    category: 'personal',
    rule: '40m audiobook/music + optional 5m technical voice note; 30m walk leaves work outside flat.',
  },
  {
    time: '19:15-20:30',
    activity: 'Rest, Dinner & Parents Call',
    category: 'rest',
    rule: 'Freshen up, eat dinner, call parents with full presence.',
  },
  {
    time: '20:30-21:15',
    activity: opts.eveningDeepWork,
    category: 'study',
    rule: opts.eveningRule,
  },
  {
    time: '21:15-22:30',
    activity: 'Guilt-Free Free Time (Hard 22:15 Digital Sunset)',
    category: 'personal',
    rule: 'Flatmates, shows, or leisure. Put phone off bed at 22:15 sharp.',
  },
  {
    time: '22:30-22:45',
    activity: 'Mindfulness #3: 3-Line Evening Shutdown',
    category: 'rest',
    rule: 'Log 1 win, 1 lesson, tomorrow’s #1 priority before sleep.',
  },
  {
    time: '22:45-06:30',
    activity: 'Sleep & Physical Recovery (~7h 45m)',
    category: 'rest',
    rule: 'Protected sleep window for memory consolidation and gym recovery.',
  },
];

export const DEFAULT_SCHEDULE: Record<string, ScheduleBlock[]> = {
  Monday: createWeekdayBlocks({
    gymActivity: 'Society Gym Strength + Shower',
    gymRule: 'Kristal Citrine gym: 40–45m strength session + shower.',
    morningDeepWork: 'Deep Work Block 1: Java 25, Spring Boot 4.2, PostgreSQL & Linux/Docker',
    morningRule: 'Laptop deep work: hand-code backend/SQL/Linux first before AI review.',
    eveningDeepWork: 'Deep Work Block 2: FSRS Review / SQL-Linux Lab / Clean Commit',
    eveningRule: '45m consolidation or toggle MVD (15m minimal check-in) if drained.',
  }),
  Tuesday: createWeekdayBlocks({
    gymActivity: 'Society Gym Strength + Shower',
    gymRule: 'Kristal Citrine gym: 40–45m strength session + shower.',
    morningDeepWork: 'Deep Work Block 1: Java DSA (10m Paper Dry-Run → Code & FSRS)',
    morningRule: '10m quick paper dry-run beside laptop, then code, test edge cases & submit in Java.',
    eveningDeepWork: 'Deep Work Block 2: FSRS DSA Revision & Mistake Vault',
    eveningRule: 'Complete due FSRS reviews and log 2-line mistake notes (or toggle MVD).',
  }),
  Wednesday: createWeekdayBlocks({
    gymActivity: 'Mandatory 20m Mobility + Recovery',
    gymRule: 'Neck, thoracic, and wrist stretching to counter double-desk fatigue + extra rest.',
    morningDeepWork: 'Deep Work Block 1: Java 25, Spring Boot 4.2, PostgreSQL & Linux/Docker',
    morningRule: 'Laptop deep work: schema/API/Docker/Linux hands-on.',
    eveningDeepWork: 'Zero-Guilt Spillover Slot (Mon/Tue Catch-Up Only)',
    eveningRule: 'Zero new tasks scheduled; dedicated solely to catching up missed Mon/Tue work.',
  }),
  Thursday: createWeekdayBlocks({
    gymActivity: 'Society Gym Strength + Shower',
    gymRule: 'Kristal Citrine gym: 40–45m strength session + shower.',
    morningDeepWork: 'Deep Work Block 1: Java DSA (10m Paper Dry-Run → Code & FSRS)',
    morningRule: '10m quick paper dry-run beside laptop, then code, test edge cases & submit in Java.',
    eveningDeepWork: 'Deep Work Block 2: FSRS Review / LLD Java Machine Coding',
    eveningRule: 'Consolidate Java DSA patterns or LLD class structure (or toggle MVD).',
  }),
  Friday: createWeekdayBlocks({
    gymActivity: 'Society Gym Strength + Shower',
    gymRule: 'Kristal Citrine gym: 40–45m strength session + shower.',
    morningDeepWork: 'Deep Work Block 1: Java 25, Spring Boot 4.2, PostgreSQL & Linux/Docker',
    morningRule: 'Laptop deep work: ship tests, EXPLAIN ANALYZE checks, or Docker/CI.',
    eveningDeepWork: 'Deep Work Block 2: Weekly Commit Cleanup & Saturday Sprint Prep',
    eveningRule: 'Clean GitHub commit + queue Saturday flagship build objective.',
  }),
  Saturday: [
    {
      time: '07:30-08:30',
      activity: 'Society Gym + High-Protein Breakfast',
      category: 'gym',
      rule: 'Morning workout at Kristal Citrine + cook’s breakfast.',
    },
    {
      time: '08:30-11:30',
      activity: 'Weekly Flagship Build Sprint (Career OS Java 25 / Spring Boot 4.2)',
      category: 'study',
      rule: '3h uninterrupted backend build (80% backend/SQL/Docker/tests, max 20% UI tweaks).',
    },
    {
      time: '11:30-22:30',
      activity: "Off Duty — Brother's Place, Social & Guilt-Free Rest",
      category: 'personal',
      rule: 'Hard stop at 11:30 AM. Enjoy family/brother time with zero guilt.',
    },
    {
      time: '22:30-07:30',
      activity: 'Sleep & Physical Recovery',
      category: 'rest',
      rule: 'Full weekend recovery sleep.',
    },
  ],
  Sunday: [
    {
      time: '07:30-20:00',
      activity: "Full Rest, Family & Brother's Place",
      category: 'personal',
      rule: 'Screen-light recovery and family time.',
    },
    {
      time: '20:00-20:45',
      activity: 'Weekly Review: Weak DSA, 5m 3-Number Expense Audit & Monday #1',
      category: 'study',
      rule: 'Audit FSRS weak patterns, log 3 weekly expense numbers, pick Monday 08:15 #1 task.',
    },
    {
      time: '20:45-22:30',
      activity: 'Evening Wind-Down & Digital Sunset',
      category: 'rest',
      rule: 'Relax and prepare flat/tiffin setup for Monday.',
    },
    {
      time: '22:30-06:30',
      activity: 'Sleep & Recovery for Monday 06:30',
      category: 'rest',
      rule: 'Early lights out for peak Monday morning energy.',
    },
  ],
};

export const createEmptyMindfulnessLog = (date: string): DailyMindfulnessLog => ({
  date,
  morningBreathworkDone: false,
  preWorkoutFuelDone: false,
  afternoonResetDone: false,
  wednesdayMobilityDone: false,
  digitalSunsetDone: false,
  tcsShutdownNote: '',
  eveningWin: '',
  eveningLesson: '',
  tomorrowPriority: '',
  updatedAt: new Date().toISOString(),
});

export const useDailyStore = create<DailyState>()(
  persist(
    (set, get) => ({
      journals: [],
      communications: [],
      gymSessions: [],
      schedule: DEFAULT_SCHEDULE,
      mindfulnessLogs: {},
      mvdModeByDate: {},

      saveJournal: (entry) => {
        set((state) => {
          const newJournal: JournalEntry = {
            ...entry,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
          };
          const filtered = state.journals.filter(j => j.date !== entry.date);
          return { journals: [...filtered, newJournal].sort((a, b) => b.date.localeCompare(a.date)) };
        });
      },

      getJournalByDate: (date) => {
        return get().journals.find(j => j.date === date);
      },

      getRecentJournals: (limit) => {
        return get().journals.slice(0, limit);
      },

      saveCommunication: (log) => {
        set((state) => ({
          communications: [
            {
              ...log,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
            ...state.communications,
          ].sort((a, b) => b.date.localeCompare(a.date))
        }));
      },

      getRecentCommunications: (limit) => {
        return get().communications.slice(0, limit);
      },

      saveGymSession: (session) => {
        set((state) => {
          const newSession: GymSession = {
            ...session,
            id: crypto.randomUUID(),
          };
          const filtered = state.gymSessions.filter(s => s.date !== session.date);
          return { gymSessions: [...filtered, newSession].sort((a, b) => b.date.localeCompare(a.date)) };
        });
      },

      getGymByMonth: (yearMonth) => {
        return get().gymSessions.filter(s => s.date.startsWith(yearMonth));
      },

      workoutRoutines: WORKOUT_ROUTINES,

      updateWorkoutRoutine: (routineId, updates) => {
        set(state => ({
          workoutRoutines: (state.workoutRoutines || WORKOUT_ROUTINES).map(r =>
            r.id === routineId ? { ...r, ...updates } : r
          )
        }));
      },

      updateExerciseInRoutine: (routineId, exerciseId, updates) => {
        set(state => ({
          workoutRoutines: (state.workoutRoutines || WORKOUT_ROUTINES).map(r => {
            if (r.id !== routineId) return r;
            return {
              ...r,
              exercises: r.exercises.map(ex =>
                ex.id === exerciseId ? { ...ex, ...updates } : ex
              )
            };
          })
        }));
      },

      addExerciseToRoutine: (routineId, exercise) => {
        set(state => ({
          workoutRoutines: (state.workoutRoutines || WORKOUT_ROUTINES).map(r => {
            if (r.id !== routineId) return r;
            return {
              ...r,
              exercises: [...r.exercises, exercise]
            };
          })
        }));
      },

      removeExerciseFromRoutine: (routineId, exerciseId) => {
        set(state => ({
          workoutRoutines: (state.workoutRoutines || WORKOUT_ROUTINES).map(r => {
            if (r.id !== routineId) return r;
            return {
              ...r,
              exercises: r.exercises.filter(ex => ex.id !== exerciseId)
            };
          })
        }));
      },

      resetRoutinesToDefaults: () => {
        set({ workoutRoutines: WORKOUT_ROUTINES });
      },

      updateSchedule: (dayOfWeek, blocks) => {
        set((state) => ({
          schedule: {
            ...state.schedule,
            [dayOfWeek]: blocks,
          }
        }));
      },

      getScheduleForDay: (dayOfWeek) => {
        const schedule = get().schedule;
        if (schedule[dayOfWeek] && schedule[dayOfWeek].length > 0) return schedule[dayOfWeek];
        const normalized = dayOfWeek.toLowerCase();
        for (const [key, val] of Object.entries(schedule)) {
          if (key.toLowerCase() === normalized && val.length > 0) return val;
        }
        for (const [key, val] of Object.entries(DEFAULT_SCHEDULE)) {
          if (key.toLowerCase() === normalized) return val;
        }
        return [];
      },

      resetAllScheduleToDefaults: () => {
        set({ schedule: DEFAULT_SCHEDULE });
      },

      saveMindfulnessLog: (date, updates) => {
        set((state) => {
          const existing = state.mindfulnessLogs?.[date] || createEmptyMindfulnessLog(date);
          return {
            mindfulnessLogs: {
              ...(state.mindfulnessLogs || {}),
              [date]: {
                ...existing,
                ...updates,
                date,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      getMindfulnessLog: (date) => {
        const logs = get().mindfulnessLogs || {};
        return logs[date] || createEmptyMindfulnessLog(date);
      },

      toggleMvdMode: (date) => {
        set((state) => {
          const prev = Boolean(state.mvdModeByDate?.[date]);
          return {
            mvdModeByDate: {
              ...(state.mvdModeByDate || {}),
              [date]: !prev,
            },
          };
        });
      },

      isMvdMode: (date) => {
        return Boolean(get().mvdModeByDate?.[date]);
      },
    }),
    {
      name: 'career-os-daily',
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (!persistedState || version < 2) {
          return {
            ...persistedState,
            schedule: DEFAULT_SCHEDULE,
            mindfulnessLogs: persistedState?.mindfulnessLogs || {},
            mvdModeByDate: persistedState?.mvdModeByDate || {},
          };
        }
        return persistedState;
      },
    }
  )
);
