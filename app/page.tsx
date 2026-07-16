"use client";

import { useEffect, useState } from "react";
import {
  DayEntry,
  Journal,
  MorningEntry,
  NightEntry,
  computeStreak,
  loadJournal,
  saveJournal,
  todayKey,
  MOOD_EMOJI,
} from "@/lib/journal";
import MorningJournal from "@/components/MorningJournal";
import NightJournal from "@/components/NightJournal";
import Insights from "@/components/Insights";

type Tab = "today" | "insights" | "history";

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
  const [tab, setTab] = useState<Tab>("today");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setJournal(loadJournal());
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
        {(["today", "insights", "history"] as Tab[]).map((t) => (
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

      {tab === "insights" && <Insights journal={journal} />}
      {tab === "history" && <History journal={journal} />}
    </main>
  );
}
