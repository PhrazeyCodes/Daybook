"use client";

import { useMemo, useState } from "react";
import { MorningEntry, MORNING_PROMPTS, MOOD_EMOJI, MOOD_LABELS } from "@/lib/journal";
import MoodPicker from "./MoodPicker";

export default function MorningJournal({
  entry,
  onSave,
}: {
  entry?: MorningEntry;
  onSave: (e: MorningEntry) => void;
}) {
  const [gratitude, setGratitude] = useState(["", "", ""]);
  const [intention, setIntention] = useState("");
  const [priorities, setPriorities] = useState(["", "", ""]);
  const [mood, setMood] = useState(0);

  const prompt = useMemo(
    () => MORNING_PROMPTS[new Date().getDate() % MORNING_PROMPTS.length],
    []
  );

  if (entry) {
    return (
      <div className="card morning-card">
        <span className="badge morning-badge">Morning</span>
        <h2>
          Morning journal <span className="done-check">✓ done</span>
        </h2>
        <p className="summary-line">
          <b>Grateful for:</b> {entry.gratitude.filter(Boolean).join(" · ")}
        </p>
        <p className="summary-line">
          <b>Intention:</b> {entry.intention}
        </p>
        {entry.priorities.filter(Boolean).length > 0 && (
          <p className="summary-line">
            <b>Priorities:</b> {entry.priorities.filter(Boolean).join(" · ")}
          </p>
        )}
        <p className="summary-line">
          <b>Mood:</b> {MOOD_EMOJI[entry.mood]} {MOOD_LABELS[entry.mood]}
        </p>
      </div>
    );
  }

  const valid = gratitude.some((g) => g.trim()) && intention.trim() && mood > 0;

  return (
    <div className="card morning-card">
      <span className="badge morning-badge">Morning</span>
      <h2>Start your day with intention</h2>
      <p className="sub">Two minutes now shapes the next sixteen hours.</p>

      <div className="prompt-hint">Today&apos;s prompt: {prompt}</div>

      <label className="field-label">Three things you&apos;re grateful for</label>
      <div className="stack">
        {gratitude.map((g, i) => (
          <input
            key={i}
            type="text"
            placeholder={`Gratitude ${i + 1}`}
            value={g}
            onChange={(e) => {
              const next = [...gratitude];
              next[i] = e.target.value;
              setGratitude(next);
            }}
          />
        ))}
      </div>

      <label className="field-label">Today&apos;s intention — what matters most?</label>
      <textarea
        rows={2}
        placeholder="e.g. Be fully present in every conversation"
        value={intention}
        onChange={(e) => setIntention(e.target.value)}
      />

      <label className="field-label">Top 3 priorities (optional)</label>
      <div className="stack">
        {priorities.map((p, i) => (
          <input
            key={i}
            type="text"
            placeholder={`Priority ${i + 1}`}
            value={p}
            onChange={(e) => {
              const next = [...priorities];
              next[i] = e.target.value;
              setPriorities(next);
            }}
          />
        ))}
      </div>

      <label className="field-label">How do you feel this morning?</label>
      <MoodPicker value={mood} onChange={setMood} />

      <button
        className="btn morning-btn"
        disabled={!valid}
        onClick={() =>
          onSave({
            gratitude,
            intention: intention.trim(),
            priorities,
            mood,
            completedAt: new Date().toISOString(),
          })
        }
      >
        Save morning journal
      </button>
    </div>
  );
}
