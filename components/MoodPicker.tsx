"use client";

import { MOOD_EMOJI, MOOD_LABELS } from "@/lib/journal";

export default function MoodPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mood-row">
      {[1, 2, 3, 4, 5].map((m) => (
        <button
          key={m}
          type="button"
          className={value === m ? "selected" : ""}
          onClick={() => onChange(m)}
        >
          {MOOD_EMOJI[m]}
          <small>{MOOD_LABELS[m]}</small>
        </button>
      ))}
    </div>
  );
}
