"use client";

import { useState } from "react";
import { Thought, daysAgo, uid } from "@/lib/journal";

const INTENSITY = ["", "Mild", "Nagging", "Heavy", "Intense", "Boiling"];

function ThoughtItem({
  t,
  onUpdate,
}: {
  t: Thought;
  onUpdate: (t: Thought) => void;
}) {
  const [reflecting, setReflecting] = useState(false);
  const [text, setText] = useState("");
  const age = daysAgo(t.createdAt);

  function addReflection(markOvercome: boolean) {
    onUpdate({
      ...t,
      status: markOvercome ? "overcome" : t.status,
      reflections: text.trim()
        ? [...t.reflections, { date: new Date().toISOString(), text: text.trim() }]
        : t.reflections,
    });
    setText("");
    setReflecting(false);
  }

  return (
    <div className="thought-item">
      <div className="thought-meta">
        <span className={`badge ${t.status === "overcome" ? "overcome-badge" : "open-badge"}`}>
          {t.status === "overcome" ? "Overcome ✓" : "Processing"}
        </span>
        <span className="muted">
          {age === 0 ? "today" : age === 1 ? "yesterday" : `${age} days ago`} ·{" "}
          {INTENSITY[t.intensity]} at the time
        </span>
      </div>
      <p className="thought-text">{t.text}</p>

      {t.reflections.map((r, i) => (
        <div className="reflection" key={i}>
          <span className="muted">
            Reflection · {daysAgo(r.date) === 0 ? "today" : `${daysAgo(r.date)}d later`}:
          </span>{" "}
          {r.text}
        </div>
      ))}

      {reflecting ? (
        <div>
          <textarea
            rows={2}
            placeholder="Looking back at this now — what changed? How did you handle it?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="btn-row">
            <button className="btn btn-sm" onClick={() => addReflection(false)}>
              Save reflection
            </button>
            {t.status === "open" && (
              <button className="btn btn-sm overcome-btn" onClick={() => addReflection(true)}>
                Save & mark overcome
              </button>
            )}
            <button className="link-btn" onClick={() => setReflecting(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button className="link-btn" onClick={() => setReflecting(true)}>
          {t.reflections.length ? "Add another reflection" : "Reflect on this"}
        </button>
      )}
    </div>
  );
}

export default function Thoughts({
  thoughts,
  onChange,
}: {
  thoughts: Thought[];
  onChange: (t: Thought[]) => void;
}) {
  const [text, setText] = useState("");
  const [intensity, setIntensity] = useState(0);

  function post() {
    const t: Thought = {
      id: uid(),
      createdAt: new Date().toISOString(),
      text: text.trim(),
      intensity,
      status: "open",
      reflections: [],
    };
    onChange([t, ...thoughts]);
    setText("");
    setIntensity(0);
  }

  const open = thoughts.filter((t) => t.status === "open");
  const overcome = thoughts.filter((t) => t.status === "overcome");

  return (
    <>
      <div className="card">
        <h2>Get it out of your head</h2>
        <p className="sub">
          Rant, vent, worry — unfiltered. Future you will come back and see how
          far you&apos;ve come.
        </p>
        <textarea
          rows={4}
          placeholder="What's on your mind? No structure, no judgment."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <label className="field-label">How heavy does it feel right now?</label>
        <div className="mood-row">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              className={intensity === i ? "selected" : ""}
              onClick={() => setIntensity(i)}
            >
              {i}
              <small>{INTENSITY[i]}</small>
            </button>
          ))}
        </div>
        <button className="btn" disabled={!text.trim() || !intensity} onClick={post}>
          Release it
        </button>
      </div>

      {overcome.length > 0 && (
        <div className="growth-note">
          You&apos;ve overcome <b>{overcome.length}</b> of{" "}
          <b>{thoughts.length}</b> things you once carried. That&apos;s growth.
        </div>
      )}

      {thoughts.length === 0 ? (
        <div className="card">
          <p className="empty-note">
            Nothing here yet. When something weighs on you, leave it here.
          </p>
        </div>
      ) : (
        <div className="card">
          {[...open, ...overcome].map((t) => (
            <ThoughtItem
              key={t.id}
              t={t}
              onUpdate={(nt) =>
                onChange(thoughts.map((x) => (x.id === nt.id ? nt : x)))
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
