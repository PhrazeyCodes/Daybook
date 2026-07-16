// ---------- Types ----------

export interface MorningEntry {
  gratitude: string[]; // 3 things
  intention: string; // today's focus
  priorities: string[]; // top 3
  mood: number; // 1-5
  completedAt: string; // ISO
}

export interface NightEntry {
  wins: string; // what went well
  lesson: string; // what could be better / lesson learned
  release: string; // worries to let go of
  mood: number; // 1-5
  dayRating: number; // 1-5
  tags: string[]; // activities that shaped the day
  completedAt: string; // ISO
}

export interface DayEntry {
  date: string; // YYYY-MM-DD
  morning?: MorningEntry;
  night?: NightEntry;
}

export type Journal = Record<string, DayEntry>;

// ---------- Constants ----------

export const MOOD_LABELS = ["", "Rough", "Low", "Okay", "Good", "Great"];
export const MOOD_EMOJI = ["", "😞", "😕", "😐", "🙂", "😄"];

export const DEFAULT_TAGS = [
  "Exercise",
  "Good sleep",
  "Family",
  "Friends",
  "Deep work",
  "Meetings",
  "Outdoors",
  "Reading",
  "Screen time",
  "Ate well",
  "Stress",
  "Meditation",
];

export const MORNING_PROMPTS = [
  "What would make today great?",
  "What is the one thing that matters most today?",
  "How do you want to show up for others today?",
  "What challenge might arise today, and how will you meet it calmly?",
  "What are you looking forward to?",
];

export const NIGHT_PROMPTS = [
  "What moment today deserves to be remembered?",
  "What did you learn about yourself today?",
  "Who made your day better, and did you tell them?",
  "What would you do differently if you could relive today?",
  "What are you proud of, however small?",
];

// ---------- Storage ----------

const KEY = "daybook.journal.v1";

export function loadJournal(): Journal {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveJournal(j: Journal) {
  localStorage.setItem(KEY, JSON.stringify(j));
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ---------- Stats ----------

export function computeStreak(j: Journal): number {
  let streak = 0;
  const d = new Date();
  // today counts if present; otherwise start from yesterday
  if (!j[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (j[todayKey(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function entryCount(j: Journal): number {
  return Object.keys(j).length;
}

export function avgMood(j: Journal, days = 30): number | null {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const moods: number[] = [];
  for (const e of Object.values(j)) {
    if (new Date(e.date) < cutoff) continue;
    if (e.morning?.mood) moods.push(e.morning.mood);
    if (e.night?.mood) moods.push(e.night.mood);
  }
  if (!moods.length) return null;
  return moods.reduce((a, b) => a + b, 0) / moods.length;
}

export interface TagStat {
  tag: string;
  count: number;
  avgRating: number;
  delta: number; // vs overall average day rating
}

export function tagCorrelations(j: Journal): TagStat[] {
  const ratings: number[] = [];
  const byTag: Record<string, number[]> = {};
  for (const e of Object.values(j)) {
    if (!e.night) continue;
    ratings.push(e.night.dayRating);
    for (const t of e.night.tags) {
      (byTag[t] ||= []).push(e.night.dayRating);
    }
  }
  if (ratings.length < 3) return [];
  const overall = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  return Object.entries(byTag)
    .filter(([, r]) => r.length >= 2)
    .map(([tag, r]) => {
      const avg = r.reduce((a, b) => a + b, 0) / r.length;
      return { tag, count: r.length, avgRating: avg, delta: avg - overall };
    })
    .sort((a, b) => b.delta - a.delta);
}

// ---------- Thoughts (vent + reflect) ----------

export interface Reflection {
  date: string; // ISO
  text: string;
}

export interface Thought {
  id: string;
  createdAt: string; // ISO
  text: string;
  intensity: number; // 1-5 how heavy it feels right now
  status: "open" | "overcome";
  reflections: Reflection[];
}

const THOUGHTS_KEY = "daybook.thoughts.v1";

export function loadThoughts(): Thought[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(THOUGHTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveThoughts(t: Thought[]) {
  localStorage.setItem(THOUGHTS_KEY, JSON.stringify(t));
}

export function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

// ---------- Goals (compound day by day) ----------

export interface GoalStep {
  date: string; // YYYY-MM-DD
  note: string;
}

export interface Goal {
  id: string;
  title: string;
  why: string;
  createdAt: string; // ISO
  targetDate?: string; // YYYY-MM-DD
  steps: GoalStep[];
  completed: boolean;
}

const GOALS_KEY = "daybook.goals.v1";

export function loadGoals(): Goal[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(GOALS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveGoals(g: Goal[]) {
  localStorage.setItem(GOALS_KEY, JSON.stringify(g));
}

export function goalStreak(goal: Goal): number {
  const dates = new Set(goal.steps.map((s) => s.date));
  let streak = 0;
  const d = new Date();
  if (!dates.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (dates.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// morning-mood vs night-mood lift on days with both
export function eveningLift(j: Journal): number | null {
  const diffs: number[] = [];
  for (const e of Object.values(j)) {
    if (e.morning && e.night) diffs.push(e.night.mood - e.morning.mood);
  }
  if (diffs.length < 3) return null;
  return diffs.reduce((a, b) => a + b, 0) / diffs.length;
}
