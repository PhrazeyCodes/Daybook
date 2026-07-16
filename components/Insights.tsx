"use client";

import {
  Journal,
  avgMood,
  computeStreak,
  entryCount,
  eveningLift,
  tagCorrelations,
} from "@/lib/journal";

function YearInPixels({ journal }: { journal: Journal }) {
  const year = new Date().getFullYear();
  const start = new Date(year, 0, 1);
  const days: { key: string; rating?: number }[] = [];
  const d = new Date(start);
  while (d.getFullYear() === year) {
    const key = `${year}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const e = journal[key];
    days.push({ key, rating: e?.night?.dayRating ?? (e?.morning ? 3 : undefined) });
    d.setDate(d.getDate() + 1);
  }
  return (
    <div className="card">
      <h2>Year in pixels — {year}</h2>
      <p className="sub">Every square is a day, colored by how you rated it.</p>
      <div className="pixel-grid">
        {days.map((day) => (
          <div
            key={day.key}
            className={`pixel${day.rating ? ` r${day.rating}` : ""}`}
            title={day.key}
          />
        ))}
      </div>
      <div className="legend">
        <span><i style={{ background: "#d98d75" }} />Poor</span>
        <span><i style={{ background: "#e9d68a" }} />Okay</span>
        <span><i style={{ background: "#5da97c" }} />Perfect</span>
        <span><i style={{ background: "#eee7db" }} />No entry</span>
      </div>
    </div>
  );
}

export default function Insights({ journal }: { journal: Journal }) {
  const streak = computeStreak(journal);
  const count = entryCount(journal);
  const mood = avgMood(journal);
  const corr = tagCorrelations(journal);
  const lift = eveningLift(journal);

  return (
    <>
      <div className="stat-grid">
        <div className="stat">
          <div className="num">{streak}</div>
          <div className="lbl">day streak</div>
        </div>
        <div className="stat">
          <div className="num">{count}</div>
          <div className="lbl">days journaled</div>
        </div>
        <div className="stat">
          <div className="num">{mood ? mood.toFixed(1) : "—"}</div>
          <div className="lbl">avg mood (30d)</div>
        </div>
      </div>

      <YearInPixels journal={journal} />

      <div className="card">
        <h2>What actually shapes your days</h2>
        <p className="sub">
          Average day rating when a tag is present vs your overall average.
        </p>
        {corr.length === 0 ? (
          <p className="empty-note">
            Complete a few night journals with tags and your patterns will
            appear here.
          </p>
        ) : (
          corr.map((c) => {
            const width = Math.min(Math.abs(c.delta) / 2, 1) * 50;
            return (
              <div className="corr-row" key={c.tag}>
                <span className="tag-name">{c.tag}</span>
                <div className="corr-bar-track">
                  <div
                    className={`corr-bar ${c.delta >= 0 ? "pos" : "neg"}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
                <span className="corr-delta">
                  {c.delta >= 0 ? "+" : ""}
                  {c.delta.toFixed(2)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {lift !== null && (
        <div className="card">
          <h2>Morning vs night mood</h2>
          <p className="sub">
            On days you journal both, your mood shifts by{" "}
            <b>
              {lift >= 0 ? "+" : ""}
              {lift.toFixed(2)}
            </b>{" "}
            from morning to night on average.
          </p>
        </div>
      )}
    </>
  );
}
