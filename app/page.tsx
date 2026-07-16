"use client";

import { useEffect, useState } from "react";
import {
  DayEntry,
  Journal,
  MorningEntry,
  NightEntry,
  Thought,
  Goal,
  computeStreak,
  loadJournal,
  saveJournal,
  loadThoughts,
  saveThoughts,
  loadGoals,
  saveGoals,
  todayKey,
  MOOD_EMOJI,
} from "@/lib/journal";
import MorningJournal from "@/components/MorningJournal";
import NightJournal from "@/components/NightJournal";
import Insights from "@/components/Insights";
import Thoughts from "@/components/Thoughts";
import Goals from "@/components/Goals";

type Tab = "today" | "goals" | "thoughts" | "insights" | "history";

function History({ journal }: { journal: Journal }) {
  const entries = Object.values(journal).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  if (!entries.length)
    return (
      <div className="card">
        <p className="empty-note">No entries yet. Your story starts today.</p>
      </div>
    );
  return (
    <div className="card">
      {entries.map((e: DayEntry) => (
        <div className="history-day" key={e.date}>
          <div className="history-date">
            {new Date(e.date + "T12:00:00").toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            {e.night && (
              <span className="muted"> · {e.night.dayRating}/5 {MOOD_EMOJI[e.night.mood]}</span>
            )}
          </div>
          {e.morning && (
            <p className="summary-line">
              <b>Intention:</b> {e.morning.intention}
            </p>
          )}
          {e.night && (
            <p className="summary-line">
              <b>Wins:</b> {e.night.wins}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [journal, setJournal] = useState<Journal>({});
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tab, setTab] = useState<Tab>("today");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setJournal(loadJournal());
    setThoughts(loadThoughts());
    setGoals(loadGoals());
    setLoaded(true);
  }, []);

  const key = todayKey();
  const today = journal[key];
  const streak = computeStreak(journal);

  function update(part: Partial<DayEntry>) {
    const next: Journal = {
      ...journal,
      [key]: { ...journal[key], ...part, date: key },
    };
    setJournal(next);
    saveJournal(next);
  }

  if (!loaded) return null;

  return (
    <main className="container">
      <div className="header">
        <div className="brand">
          day<span>book</span>
        </div>
        <div className="streak-pill">🔥 {streak} day streak</div>
      </div>
      <div className="date-label">
        {new Date().toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </div>

      <div className="tabs">
        {(["today", "goals", "thoughts", "insights", "history"] as Tab[]).map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "today" && (
        <>
          <MorningJournal
            entry={today?.morning}
            onSave={(e: MorningEntry) => update({ morning: e })}
          />
          <NightJournal
            entry={today?.night}
            onSave={(e: NightEntry) => update({ night: e })}
          />
        </>
      )}

      {tab === "goals" && (
        <Goals
          goals={goals}
          onChange={(g) => {
            setGoals(g);
            saveGoals(g);
          }}
        />
      )}
      {tab === "thoughts" && (
        <Thoughts
          thoughts={thoughts}
          onChange={(t) => {
            setThoughts(t);
            saveThoughts(t);
          }}
        />
      )}
      {tab === "insights" && <Insights journal={journal} />}
      {tab === "history" && <History journal={journal} />}
    </main>
  );
}
