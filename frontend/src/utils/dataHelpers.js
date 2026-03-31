// ─────────────────────────────────────────────────────────────────
//  dataHelpers.js
// ─────────────────────────────────────────────────────────────────

import { C, STRENGTH_MAP, LIKERT_MAP, CAREER_MAP } from "./constants";

/** Parse string to float; null if not a number */
export function num(v) {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

/** Convert raw answer to 1–5 score */
export function toN5(v, map) {
  if (map && map[v] !== undefined) return map[v];
  const n = num(v);
  return n !== null ? Math.min(5, Math.max(1, n)) : null;
}

/** Average array of nullable numbers; defaults to 3 if all null */
export function avg(arr) {
  const valid = arr.filter((v) => v !== null && v !== undefined);
  if (!valid.length) return 3;
  return parseFloat((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2));
}

/**
 * Get value for a column key from a data row.
 * Trims ALL keys before comparing so Google Sheets spaces don't break lookups.
 */
export function get(row, key) {
  if (!row) return "";
  // Direct match first (fastest)
  if (row[key] !== undefined) return (row[key] || "").trim();
  // Trim-and-compare fallback (handles Google Sheets leading/trailing spaces)
  const trimmedKey = key.trim();
  const match = Object.keys(row).find((k) => k.trim() === trimmedKey);
  return match ? (row[match] || "").trim() : "";
}

/** Compute 6 dimension scores (1–5) for a single student row */
export function getScores(row) {
  return {
    "Self Awareness":  avg([
      toN5(get(row, C.strengths), STRENGTH_MAP),
      toN5(get(row, C.confident), LIKERT_MAP),
      toN5(get(row, C.values)),
      toN5(get(row, C.awareness)),
    ]),
    "Family Bond": avg([
      toN5(get(row, C.familyComfort)),
      toN5(get(row, C.familyUnderstand)),
      toN5(get(row, C.familyInfluence)),
    ]),
    "Mental Well-being": toN5(get(row, C.wellbeing)) || 3,
    "Productivity": avg([
      toN5(get(row, C.productive)),
      toN5(get(row, C.timeManage)),
    ]),
    "Career Clarity": toN5(get(row, C.careerClarity), CAREER_MAP) || 3,
    "Social Calm": avg([
      toN5(get(row, C.calm)),
      toN5(get(row, C.empathy)),
    ]),
  };
}

/** Classify well-being score → { label, color, bg } */
export function classify(score) {
  if (score >= 4.5) return { label: "Thriving",   color: "#2a6b45", bg: "#e8f5ee" };
  if (score >= 3.5) return { label: "Stable",     color: "#1e3f7a", bg: "#e8eef8" };
  if (score >= 2.5) return { label: "Struggling", color: "#c8941a", bg: "#fdf3e0" };
  return               { label: "At Risk",   color: "#bf4020", bg: "#fde8e4" };
}

/** Map numeric score to bar color */
export function scoreColor(score) {
  if (score >= 4) return "#2a6b45";
  if (score >= 3) return "#1e3f7a";
  if (score >= 2) return "#c8941a";
  return "#bf4020";
}

/** Get up to 2 initials from a name */
export function initials(name) {
  if (!name || name === "Anonymous") return "?";
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

/** Count occurrences of each unique value in a column */
export function freq(rows, key) {
  const counts = {};
  rows.forEach((r) => {
    const v = get(r, key);
    if (v) counts[v] = (counts[v] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/** Build AI system prompt from dataset */
export function buildSystemPrompt(rows) {
  if (!rows || rows.length === 0) return "You are a student well-being assistant. No data loaded yet.";

  const wb = rows.map((r) => num(get(r, C.wellbeing))).filter((v) => v !== null);
  const avgWb = wb.length ? (wb.reduce((a, b) => a + b, 0) / wb.length).toFixed(1) : "N/A";

  const stresses    = freq(rows, C.stress);
  const motivations = freq(rows, C.motivation);
  const obstacles   = freq(rows, C.obstacle);
  const afterGrads  = freq(rows, C.afterGrad);

  const summaries = rows.slice(0, 50).map((r) => { // limit to 50 to avoid huge prompts
    const name   = get(r, C.name) || "Anonymous";
    const scores = getScores(r);
    return (
      `- ${name}: wellbeing=${get(r, C.wellbeing)}/5, ` +
      `stress="${get(r, C.stress)}", motivation="${get(r, C.motivation)}", ` +
      `career="${get(r, C.careerClarity)}", obstacle="${get(r, C.obstacle)}", ` +
      `after_grad="${get(r, C.afterGrad)}", self_awareness=${scores["Self Awareness"]}`
    );
  });

  return `You are a compassionate AI assistant for a student mental well-being research dashboard.

DATASET (${rows.length} students):
- Average well-being: ${avgWb}/5
- Top stressors: ${stresses.slice(0, 3).map((s) => `${s.name} (${s.value})`).join(", ")}
- Top motivations: ${motivations.slice(0, 3).map((s) => s.name).join(", ")}
- Top obstacles: ${obstacles.slice(0, 3).map((s) => s.name).join(", ")}
- Post-graduation: ${afterGrads.map((s) => `${s.name} (${s.value})`).join(", ")}

INDIVIDUAL DATA (first 50):
${summaries.join("\n")}

Answer empathetically and ground all answers in this data. Be concise and warm.`;
}
