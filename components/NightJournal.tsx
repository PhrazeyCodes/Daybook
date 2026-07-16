"use client";

import { useMemo, useState } from "react";
import {
  NightEntry,
  NIGHT_PROMPTS,
  DEFAULT_TAGS,
  MOOD_EMOJI,
  MOOD_LABELS,
} from "@/lib/journal";
import MoodPicker from "./MoodPicker";

export default function NightJournal({
  entry,
  onSave,
}: {
  entry?: NightEntry;
  onSave: (e: NightEntry) => void;
}) {
  const [wins, setWins] = useState("");
  const [lesson, setLesson] = useState("");
  const [release, setRelease] = useState("");
  const [mood, setMood] = useState(0);
  const [dayRating, setDayRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);

  const prompt = useMemo(
    () => NIGHT_PROMPTS[new Date().getDate() % NIGHT_PROMPTS.length],
    []
  );

  if (entry) {
    return (
      <div className="card night-card">
        <span className="badge night-badge">Night</span>
        <h2>
          Night journal <span className="done-check">✓ done</span>
        </h2>
        <p className="summary-line">
          <b>Wins:</b> {entry.wins}
        </p>
        {entry.lesson && (
          <p className="summary-line">
            <b>Lesson:</b> {entry.lesson}
          </p>
        )}
        {entry.release && (
          <p className="summary-line">
            <b>Let go of:</b> {entry.release}
          </p>
        )}
        <p className="summary-line">
          <b>Day rating:</b> {entry.dayRating}/5 · <b>Mood:</b>{" "}
          {MOOD_EMOJI[entry.mood]} {MOOD_LABELS[entry.mood]}
        </p>
        {entry.tags.length > 0 && (
          <p className="summary-line muted">{entry.tags.join(" · ")}</p>
        )}
      </div>
    );
  }

  const valid = wins.trim() && mood > 0 && dayRating > 0;

  return (
    <div className="card night-card">
      <span className="badge night-badge">Night</span>
      <h2>Close the day with reflection</h2>
      <p className="sub">
        Review, learn, release — then sleep with a clear mind.
      </p>

      <div className="prompt-hint">Tonight&apos;s prompt: {prompt}</div>

      <label className="field-label">What went well today?</label>
      <textarea
        rows={2}
        placeholder="Wins, big or small"
        value={wins}
        onChange={(e) => setWins(e.target.value)}
      />

      <label className="field-label">What could have gone better? What did you learn?</label>
      <textarea
        rows={2}
        placeholder="One lesson to carry forward"
        value={lesson}
        onChange={(e) => setLesson(e.target.value)}
      />

      <label className="field-label">Anything to let go of before sleep?</label>
      <textarea
        rows={2}
        placeholder="Write the worry down, then leave it here"
        value={release}
        onChange={(e) => setRelease(e.target.value)}
      />

      <label className="field-label">What shaped your day? (tap all that apply)</label>
      <div className="tag-row">
        {DEFAULT_TAGS.map((t) => (
          <button
            key={t}
            type="button"
            className={tags.includes(t) ? "selected" : ""}
            onClick={() =>
              setTags((prev) =>
                prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
              )
            }
          >
            {t}
          </button>
        ))}
      </div>

      <label className="field-label">Rate your day</label>
      <div className="mood-row">
        {[1, 2, 3, 4, 5].map((r) => (
          <button
            key={r}
            type="button"
            className={dayRating === r ? "selected" : ""}
            onClick={() => setDayRating(r)}
          >
            {r}
            <small>{r === 1 ? "Poor" : r === 5 ? "Perfect" : " "}</small>
          </button>
        ))}
      </div>

      <label className="field-label">How do you feel tonight?</label>
      <MoodPicker value={mood} onChange={setMood} />

      <button
        className="btn night-btn"
        disabled={!valid}
        onClick={() =>
          onSave({
            wins: wins.trim(),
            lesson: lesson.trim(),
            release: release.trim(),
            mood,
            dayRating,
            tags,
            completedAt: new Date().toISOString(),
          })
        }
      >
        Save night journal
      </button>
    </div>
  );
}
