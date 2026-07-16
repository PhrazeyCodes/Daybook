"use client";

import { useState } from "react";
import { Goal, goalStreak, todayKey, uid, daysAgo } from "@/lib/journal";

function Last30Dots({ goal }: { goal: Goal }) {
  const dates = new Set(goal.steps.map((s) => s.date));
  const dots: { key: string; hit: boolean }[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 29);
  for (let i = 0; i < 30; i++) {
    const k = todayKey(d);
    dots.push({ key: k, hit: dates.has(k) });
    d.setDate(d.getDate() + 1);
  }
  return (
    <div className="dot-row">
      {dots.map((x) => (
        <span key={x.key} className={`dot${x.hit ? " hit" : ""}`} title={x.key} />
      ))}
    </div>
  );
}

function GoalCard({
  goal,
  onUpdate,
}: {
  goal: Goal;
  onUpdate: (g: Goal) => void;
}) {
  const [note, setNote] = useState("");
  const today = todayKey();
  const doneToday = goal.steps.some((s) => s.date === today);
  const streak = goalStreak(goal);
  const age = Math.max(daysAgo(goal.createdAt), 0) + 1;
  const consistency = Math.round((goal.steps.length / age) * 100);

  function logStep() {
    onUpdate({
      ...goal,
      steps: [...goal.steps, { date: today, note: note.trim() }],
    });
    setNote("");
  }

  return (
    <div className={`card goal-card${goal.completed ? " completed" : ""}`}>
      <div className="goal-head">
        <h2>{goal.title}</h2>
        {goal.completed && <span className="badge overcome-badge">Achieved ✓</span>}
      </div>
      {goal.why && <p className="sub">Why: {goal.why}</p>}

      <div className="goal-stats">
        <span><b>{goal.steps.length}</b> steps</span>
        <span><b>{streak}</b> day streak</span>
        <span><b>{consistency}%</b> of days</span>
        {goal.targetDate && (
          <span>
            <b>{Math.max(Math.ceil((new Date(goal.targetDate + "T12:00:00").getTime() - Date.now()) / 86400000), 0)}</b>{" "}
            days left
          </span>
        )}
      </div>

      <Last30Dots goal={goal} />

      {!goal.completed && (
        <>
          {doneToday ? (
            <p className="done-check" style={{ marginTop: 12 }}>
              ✓ Step logged today — compounding.
            </p>
          ) : (
            <>
              <label className="field-label">
                What small step did you take (or will you take) today?
              </label>
              <input
                type="text"
                placeholder="e.g. 20 minutes of practice"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="btn-row">
                <button className="btn btn-sm" disabled={!note.trim()} onClick={logStep}>
                  Log today&apos;s step
                </button>
              </div>
            </>
          )}
          <button
            className="link-btn"
            onClick={() => onUpdate({ ...goal, completed: true })}
          >
            Mark goal achieved
          </button>
        </>
      )}

      {goal.steps.length > 0 && (
        <details className="step-log">
          <summary>Step log</summary>
          {[...goal.steps].reverse().map((s, i) => (
            <p className="summary-line" key={i}>
              <b>{s.date}</b> — {s.note || "step logged"}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}

export default function Goals({
  goals,
  onChange,
}: {
  goals: Goal[];
  onChange: (g: Goal[]) => void;
}) {
  const [title, setTitle] = useState("");
  const [why, setWhy] = useState("");
  const [target, setTarget] = useState("");
  const [adding, setAdding] = useState(false);

  function addGoal() {
    const g: Goal = {
      id: uid(),
      title: title.trim(),
      why: why.trim(),
      createdAt: new Date().toISOString(),
      targetDate: target || undefined,
      steps: [],
      completed: false,
    };
    onChange([g, ...goals]);
    setTitle("");
    setWhy("");
    setTarget("");
    setAdding(false);
  }

  const active = goals.filter((g) => !g.completed);
  const done = goals.filter((g) => g.completed);

  return (
    <>
      <div className="card">
        <h2>Goals, one day at a time</h2>
        <p className="sub">
          Big goals fall to small daily steps. Log one step a day and watch it
          compound.
        </p>
        {adding ? (
          <>
            <label className="field-label">Goal</label>
            <input
              type="text"
              placeholder="e.g. Run a half marathon"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label className="field-label">Why does this matter to you?</label>
            <input
              type="text"
              placeholder="Your reason on the hard days"
              value={why}
              onChange={(e) => setWhy(e.target.value)}
            />
            <label className="field-label">Target date (optional)</label>
            <input
              type="text"
              placeholder="YYYY-MM-DD"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <div className="btn-row">
              <button className="btn btn-sm" disabled={!title.trim()} onClick={addGoal}>
                Create goal
              </button>
              <button className="link-btn" onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <button className="btn" onClick={() => setAdding(true)}>
            + New goal
          </button>
        )}
      </div>

      {active.map((g) => (
        <GoalCard
          key={g.id}
          goal={g}
          onUpdate={(ng) => onChange(goals.map((x) => (x.id === ng.id ? ng : x)))}
        />
      ))}
      {done.map((g) => (
        <GoalCard
          key={g.id}
          goal={g}
          onUpdate={(ng) => onChange(goals.map((x) => (x.id === ng.id ? ng : x)))}
        />
      ))}

      {goals.length === 0 && (
        <div className="card">
          <p className="empty-note">
            No goals yet. Start with one that matters.
          </p>
        </div>
      )}
    </>
  );
}
