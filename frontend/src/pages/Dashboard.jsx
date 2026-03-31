import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

import { C, CHART_COLORS } from "../utils/constants";
import { num, get, getScores, classify, scoreColor, avg, freq } from "../utils/dataHelpers";

export default function Dashboard({ rows }) {
  // ── Guard: don't render if no data yet ──────────────────────
  if (!rows || rows.length === 0) {
    return (
      <div className="fade-up" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
        <div style={{ fontWeight: 700 }}>No data yet</div>
        <div style={{ fontSize: 13, marginTop: 6 }}>Waiting for survey responses to load…</div>
      </div>
    );
  }

  // ── Aggregate stats ──────────────────────────────────────────
  const wb      = rows.map((r) => num(get(r, C.wellbeing))).filter((v) => v !== null);
  const avgWb   = wb.length ? (wb.reduce((a, b) => a + b, 0) / wb.length).toFixed(1) : 0;
  const prod    = rows.map((r) => num(get(r, C.productive))).filter((v) => v !== null);
  const avgProd = prod.length ? (prod.reduce((a, b) => a + b, 0) / prod.length).toFixed(1) : 0;

  const stresses     = freq(rows, C.stress);
  const motivations  = freq(rows, C.motivation);
  const obstacles    = freq(rows, C.obstacle);
  const afterGrad    = freq(rows, C.afterGrad);
  const freeTimeData = freq(rows, C.freeTime);

  const { label: wbLabel, color: wbClr } = classify(parseFloat(avgWb));

  const wbDist = [1, 2, 3, 4, 5].map((n) => ({
    name: `${n}/5`,
    value: wb.filter((v) => Math.round(v) === n).length,
  }));

  // Safe radar — only compute if at least one valid row has scores
  const firstValid = rows.find((r) => get(r, C.wellbeing));
  const radarData = firstValid
    ? Object.keys(getScores(firstValid)).map((key) => ({
        subject: key,
        value: parseFloat(avg(rows.map((r) => getScores(r)[key])).toFixed(1)),
        fullMark: 5,
      }))
    : [];

  const stats = [
    { label: "Total Respondents", value: rows.length,    sub: "survey responses" },
    { label: "Avg Well-being",    value: `${avgWb}/5`,   sub: wbLabel,          accent: wbClr },
    { label: "Avg Productivity",  value: `${avgProd}/5`, sub: "self-reported",  accent: "var(--a3)" },
    { label: "Top Stressor",      value: stresses[0]?.name || "—",
      sub: `${stresses[0]?.value || 0} students`,        accent: "var(--accent)" },
  ];

  return (
    <div className="fade-up">
      {/* Stat tiles */}
      <div className="grid-4">
        {stats.map(({ label, value, sub, accent }) => (
          <div key={label} className="card-sm">
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color: accent || "var(--ink)", fontSize: value.toString().length > 8 ? 18 : 28 }}>
              {value}
            </div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      {/* Radar + distribution */}
      <div className="grid-2">
        <div className="card">
          <div className="sec-header">
            <span className="sec-title">Group Profile Radar</span>
            <span className="sec-count">avg across all students</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontFamily: "Syne", fill: "var(--ink2)" }} />
              <Radar dataKey="value" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.18} strokeWidth={2} dot={{ r: 3 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="sec-header">
            <span className="sec-title">Well-being Distribution</span>
            <span className="sec-count">{rows.length} students</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={wbDist} barSize={36}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} width={20} />
              <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {wbDist.map((_, i) => <Cell key={i} fill={scoreColor(i + 1)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stressors / Motivations / After-grad */}
      <div className="grid-3">
        <div className="card">
          <div className="sec-header"><span className="sec-title">Top Stressors</span></div>
          {stresses.slice(0, 5).map((s, i) => (
            <div key={i} className="score-row">
              <div className="score-label" style={{ fontSize: 11, width: 140 }}>{s.name}</div>
              <div className="score-track">
                <div className="score-fill" style={{ width: `${(s.value / rows.length) * 100}%`, background: CHART_COLORS[i % CHART_COLORS.length] }} />
              </div>
              <div className="score-num">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="sec-header"><span className="sec-title">Motivations</span></div>
          {motivations.slice(0, 5).map((s, i) => (
            <div key={i} className="score-row">
              <div className="score-label" style={{ fontSize: 11, width: 140 }}>{s.name}</div>
              <div className="score-track">
                <div className="score-fill" style={{ width: `${(s.value / rows.length) * 100}%`, background: CHART_COLORS[i % CHART_COLORS.length] }} />
              </div>
              <div className="score-num">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="sec-header"><span className="sec-title">After Graduation</span></div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={afterGrad} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={68}
                label={({ name, percent }) => `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`}
                labelLine={false} fontSize={10}>
                {afterGrad.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Obstacles + Free time */}
      <div className="grid-2">
        <div className="card">
          <div className="sec-header"><span className="sec-title">Obstacles to Goals</span></div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={obstacles} layout="vertical" barSize={14}>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={155} tick={{ fontSize: 11, fontFamily: "Syne" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {obstacles.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="sec-header"><span className="sec-title">Free Time Preferences</span></div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={freeTimeData} layout="vertical" barSize={14}>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={155} tick={{ fontSize: 11, fontFamily: "Syne" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {freeTimeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[(i + 2) % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
