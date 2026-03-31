
import { useState } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { C, CHART_COLORS } from "../utils/constants";
import { num, get, getScores, classify, scoreColor, initials } from "../utils/dataHelpers";

/* ── Individual Student View ────────────────────────────────────── */
function IndividualView({ row, idx, onBack }) {
  const name        = get(row, C.name) || "Anonymous";
  const wb          = num(get(row, C.wellbeing)) || 0;
  const { label, color, bg } = classify(wb);
  const scores      = getScores(row);
  const careerScore = scores["Career Clarity"];

  const radarData = Object.entries(scores).map(([k, v]) => ({
    subject: k, value: v, fullMark: 5,
  }));

  const profileItems = [
    { q: "Failure Response",    a: get(row, C.failure) },
    { q: "Family Relationship", a: get(row, C.familyRel) },
    { q: "Free Time",           a: get(row, C.freeTime) },
    { q: "Social Behavior",     a: get(row, C.socialBehave) },
    { q: "Figuring Self Out?",  a: get(row, C.figuringOut) },
    { q: "After Graduation",    a: get(row, C.afterGrad) },
    { q: "Motivation",          a: get(row, C.motivation) },
    { q: "Biggest Obstacle",    a: get(row, C.obstacle) },
  ];

  return (
    <div className="fade-up">
      <div className="back-btn" onClick={onBack}>← Back to students</div>

      <div className="ind-header">
        <div className="ind-avatar" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }}>
          {initials(name)}
        </div>
        <div>
          <div className="ind-name">{name}</div>
          <div className="ind-sub">
            <span className="wb-chip" style={{ background: bg, color }}>{label}</span>
            Well-being {wb}/5 · {get(row, C.stress) || "No stress reported"}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="sec-header"><span className="sec-title">Dimension Scores</span></div>
          {Object.entries(scores).map(([k, v]) => (
            <div key={k} className="score-row">
              <div className="score-label">{k}</div>
              <div className="score-track">
                <div className="score-fill" style={{ width: `${(v / 5) * 100}%`, background: scoreColor(v) }} />
              </div>
              <div className="score-num">{v}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="sec-header"><span className="sec-title">Radar Profile</span></div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontFamily: "Syne", fill: "var(--ink2)" }} />
              <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="sec-header"><span className="sec-title">Profile Details</span></div>
        <div className="profile-grid">
          {profileItems.map(({ q, a }) => (
            <div key={q} className="profile-item">
              <div className="profile-q">{q}</div>
              <div className="profile-a">{a || "—"}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="sec-header"><span className="sec-title">ML Classification Tags</span></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="ml-badge" style={{ background: bg, color }}>Well-being: {label}</span>
          <span className="ml-badge" style={{
            background: careerScore >= 3.5 ? "#e8f5ee" : "#fde8e4",
            color:      careerScore >= 3.5 ? "#2a6b45" : "#bf4020",
          }}>
            Career: {careerScore >= 4 ? "Clear" : careerScore >= 3 ? "Moderate" : "Unclear"}
          </span>
          <span className="ml-badge" style={{ background: "#e8eef8", color: "#1e3f7a" }}>
            {get(row, C.afterGrad) || "Undecided"}
          </span>
          <span className="ml-badge" style={{ background: "#fdf3e0", color: "#c8941a" }}>
            Stress: {get(row, C.stress) || "None"}
          </span>
          <span className="ml-badge" style={{ background: "#f3e8f5", color: "#7a2a6b" }}>
            Obstacle: {get(row, C.obstacle) || "None"}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Students List ──────────────────────────────────────────────── */
export default function Students({ rows }) {
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState(null);
  const [selIdx,   setSelIdx]   = useState(0);

  // Guard: no data yet
  if (!rows || rows.length === 0) {
    return (
      <div className="fade-up" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
        <div style={{ fontWeight: 700 }}>No students yet</div>
        <div style={{ fontSize: 13, marginTop: 6 }}>Waiting for survey responses to load…</div>
      </div>
    );
  }

  if (selected) {
    return <IndividualView row={selected} idx={selIdx} onBack={() => setSelected(null)} />;
  }

  // Filter: match name OR show all anonymous when search is empty
  const filtered = rows
    .map((r, originalIdx) => ({ r, originalIdx }))           // ✅ keep original index
    .filter(({ r }) => {
      const name = get(r, C.name) || "";
      if (!search.trim()) return true;
      return name.toLowerCase().includes(search.toLowerCase());
    });

  return (
    <div className="fade-up">
      <input
        className="search-input"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name…"
      />
      <div className="student-list">
        {filtered.map(({ r, originalIdx }) => {
          const name = get(r, C.name) || "Anonymous";
          const wb   = num(get(r, C.wellbeing)) || 0;
          const { label, color, bg } = classify(wb);
          return (
            <div
              key={originalIdx}                               // ✅ stable key
              className="student-row"
              onClick={() => { setSelected(r); setSelIdx(originalIdx); }} // ✅ correct index
            >
              <div className="student-avatar" style={{ background: CHART_COLORS[originalIdx % CHART_COLORS.length] }}>
                {initials(name)}
              </div>
              <div style={{ flex: 1 }}>
                <div className="student-name">{name}</div>
                <div className="student-meta">
                  {get(r, C.stress) || "—"} · {get(r, C.careerClarity) || "—"} · {get(r, C.afterGrad) || "—"}
                </div>
              </div>
              <div className="wb-bar">
                <div className="wb-fill" style={{ width: `${(wb / 5) * 100}%`, background: color }} />
              </div>
              <span className="wb-chip" style={{ background: bg, color }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
