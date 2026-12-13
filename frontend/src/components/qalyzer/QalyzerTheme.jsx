import React from "react";
import { Download } from "lucide-react";

export const Q = {
  bg: "#070b14",
  panel: "#0e1525",
  panel2: "#151f36",
  border: "#243252",
  borderSoft: "#1b2640",
  text: "#f1f5f9",
  white: "#ffffff",
  muted: "#94a3b8",
  faint: "#64748b",
  indigo: "#6366f1",
  indigoSoft: "rgba(99, 102, 241, 0.16)",
  teal: "#22d3ee",
  tealSoft: "rgba(34, 211, 238, 0.14)",
  green: "#34d399",
  greenSoft: "rgba(52, 211, 153, 0.14)",
  amber: "#f59e0b",
  amberSoft: "rgba(245, 158, 11, 0.14)",
  red: "#f87171",
  redSoft: "rgba(248, 113, 113, 0.14)",
};

export const qAxisTick = { fill: Q.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" };
export const qTooltipStyle = {
  contentStyle: { background: "#0e1525", border: "1px solid #243252", borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#f1f5f9" },
  labelStyle: { color: "#22d3ee", fontWeight: 600 },
};

export function QCard({ children, style, ...rest }) {
  return (
    <div
      style={{
        background: Q.panel,
        border: `1px solid ${Q.border}`,
        borderRadius: 12,
        padding: 18,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function QKpi({ label, value, sub, accent = Q.teal }) {
  return (
    <QCard style={{ padding: 16 }}>
      <div style={{ color: Q.muted, fontSize: 11.5, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
      <div style={{ color: accent, fontSize: 24, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginTop: 6 }}>{value}</div>
      {sub && <div style={{ color: Q.faint, fontSize: 11, marginTop: 4 }}>{sub}</div>}
    </QCard>
  );
}

export function QBadge({ label, color = Q.teal, bg = Q.tealSoft }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 9px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        color,
        background: bg,
        border: `1px solid ${color}44`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

export function QSectionHeader({ eyebrow, title, subtitle, right }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap", marginBottom: 4 }}>
      <div>
        {eyebrow && <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 3 }}>{eyebrow}</div>}
        <h2 className="font-display" style={{ color: Q.white, fontSize: 20, fontWeight: 700, margin: 0 }}>{title}</h2>
        {subtitle && <div style={{ color: Q.muted, fontSize: 12.5, marginTop: 3 }}>{subtitle}</div>}
      </div>
      {right && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>{right}</div>}
    </div>
  );
}

export function qDownloadCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function QCsvButton({ filename, rows, label = "Export CSV" }) {
  return (
    <button
      type="button"
      onClick={() => qDownloadCsv(filename, rows)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: Q.indigo,
        color: "#ffffff",
        border: "none",
        borderRadius: 8,
        padding: "8px 14px",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      <Download size={13} /> {label}
    </button>
  );
}

export function parseDurSec(dur) {
  if (!dur) return 0;
  if (typeof dur === "number") return dur;
  const parts = String(dur).split(":").map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) return parts[0] * 60 + parts[1];
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return Number(dur) || 0;
}

export function computeQalyzerScoreLocal(params = []) {
  if (!Array.isArray(params) || params.length === 0) return { total: 0, is_fatal: false, is_non_fatal: false, miss_count: 0 };
  let wSum = 0;
  let wTotal = 0;
  let fatal = false;
  let misses = 0;
  for (const p of params) {
    if (p.not_applicable || p.score === "N/A" || p.score === null || p.score === undefined) continue;
    const type = p.type === "scale" ? "scale" : "yes_no";
    const max = Number(p.max) || (type === "scale" ? 5 : 1);
    const weight = Number(p.weight) > 0 ? Number(p.weight) : 1;
    let sc = Number(p.score);
    if (isNaN(sc)) continue;
    if (sc > max && max <= 5) sc = (sc / 100) * max;
    sc = Math.max(0, Math.min(max, sc));
    wTotal += weight;
    wSum += weight * (sc / max);
    if (type === "yes_no" ? sc === 0 : sc / max < 0.6) misses += 1;
    if ((p.severity || "normal") === "fatal" && sc === 0) fatal = true;
  }
  const total = fatal ? 0 : wTotal > 0 ? Math.round((100 * wSum) / wTotal) : 0;
  return { total, is_fatal: fatal, is_non_fatal: !fatal && misses > 0, miss_count: misses };
}
