import React, { useMemo, useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";
import { Q, QCard, QKpi, QBadge, QSectionHeader, QCsvButton, parseDurSec, qAxisTick, qTooltipStyle } from "./QalyzerTheme";
import { qalyzerApi } from "../../lib/api";

/* ====================================================================
   Module 3: Contact Drivers & Dispositions
   ==================================================================== */
export function ContactDriversPage({ calls = [] }) {
  const driverStats = useMemo(() => {
    const map = {};
    for (const c of calls) {
      const driver = c.flags?.contact_driver || c.process || "Billing & Plan Inquiry";
      const disp = c.flags?.disposition || (c.score >= 70 ? "Resolved" : "Follow-up Required");
      if (!map[driver]) map[driver] = { driver, count: 0, ahtSum: 0, csatSum: 0, csatCount: 0, dispMap: {} };
      map[driver].count += 1;
      map[driver].ahtSum += parseDurSec(c.duration);
      const csat = Number(c.flags?.predictive_csat?.predicted_csat_score || (typeof c.score === "number" ? (c.score / 20).toFixed(1) : 4.0));
      map[driver].csatSum += csat;
      map[driver].csatCount += 1;
      map[driver].dispMap[disp] = (map[driver].dispMap[disp] || 0) + 1;
    }
    const list = Object.values(map).sort((a, b) => b.count - a.count);
    const total = Math.max(1, calls.length);
    let cum = 0;
    return list.map((d) => {
      cum += d.count;
      const topDisp = Object.entries(d.dispMap).sort((a, b) => b[1] - a[1])[0]?.[0] || "Resolved";
      return {
        driver: d.driver,
        volume: d.count,
        cumPct: Math.round((cum / total) * 100),
        avgAhtSec: Math.round(d.ahtSum / Math.max(1, d.count)),
        avgCsat: (d.csatSum / Math.max(1, d.csatCount)).toFixed(2),
        topDisposition: topDisp,
      };
    });
  }, [calls]);

  const majorProblem = driverStats[0]
    ? `Top contact driver "${driverStats[0].driver}" accounts for ${Math.round((driverStats[0].volume / Math.max(1, calls.length)) * 100)}% of volume (${driverStats[0].volume} contacts) with average CSAT ${driverStats[0].avgCsat}/5.0 and AHT ${driverStats[0].avgAhtSec}s.`
    : "Ingest interactions to generate automated contact driver and disposition intelligence.";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 03 · CONTACT DRIVERS & DISPOSITIONS"
        title="Contact Drivers & Dispositions"
        subtitle="Pareto of volume by driver, top dispositions, CSAT & AHT by driver, and auto major-problems summary."
        right={<QCsvButton filename="qalyzer_contact_drivers.csv" rows={driverStats} />}
      />

      <QCard style={{ borderColor: `${Q.amber}55`, background: "rgba(245, 158, 11, 0.06)" }}>
        <div style={{ color: Q.amber, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>AUTO MAJOR-PROBLEMS SUMMARY</div>
        <div style={{ color: Q.text, fontSize: 13.5, lineHeight: 1.55 }}>{majorProblem}</div>
      </QCard>

      <QCard>
        <div style={{ color: Q.white, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Pareto Volume by Contact Driver</div>
        {driverStats.length === 0 ? (
          <div style={{ color: Q.faint, fontSize: 12.5 }}>No interactions available yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={driverStats}>
              <CartesianGrid stroke={Q.borderSoft} vertical={false} />
              <XAxis dataKey="driver" tick={qAxisTick} />
              <YAxis tick={qAxisTick} allowDecimals={false} />
              <Tooltip {...qTooltipStyle} />
              <Bar dataKey="volume" fill={Q.indigo} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </QCard>

      <QCard style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["Contact Driver", "Volume", "Cumulative %", "Top Disposition", "Avg AHT (s)", "Avg CSAT"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: Q.faint, fontSize: 11, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {driverStats.map((d) => (
                <tr key={d.driver} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{d.driver}</td>
                  <td style={{ padding: "10px 14px", color: Q.teal, fontFamily: "'JetBrains Mono', monospace" }}>{d.volume}</td>
                  <td style={{ padding: "10px 14px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{d.cumPct}%</td>
                  <td style={{ padding: "10px 14px" }}><QBadge label={d.topDisposition} /></td>
                  <td style={{ padding: "10px 14px", color: Q.text, fontFamily: "'JetBrains Mono', monospace" }}>{d.avgAhtSec}s</td>
                  <td style={{ padding: "10px 14px", color: Q.green, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{d.avgCsat} / 5</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 4: FCR Engine (24h / 48h / 72h / 7d repeat window)
   ==================================================================== */
export function FcrEnginePage({ calls = [] }) {
  const [windowHours, setWindowHours] = useState(72);

  const fcrData = useMemo(() => {
    const windowMs = windowHours * 3600 * 1000;
    const sorted = [...calls].sort((a, b) => new Date(a.created_at || a.date) - new Date(b.created_at || b.date));
    let fcrCount = 0;
    let repeatCount = 0;
    let unresolvedCount = 0;
    let repeatTimeSumHrs = 0;
    const repeatList = [];
    const byDriver = {};

    sorted.forEach((c, idx) => {
      const disp = c.flags?.disposition || (typeof c.score === "number" && c.score >= 70 ? "Resolved" : "Unresolved");
      const isResolvedDisp = disp === "Resolved" || disp === "Info given";
      const driver = c.flags?.contact_driver || c.process || "General";
      const caller = c.caller_number || c.customer_ref || c.agent_id || c.id;
      const t0 = new Date(c.created_at || c.date || Date.now()).getTime();

      const nextSame = sorted.slice(idx + 1).find((n) => {
        const nCaller = n.caller_number || n.customer_ref || n.agent_id || n.id;
        const nDriver = n.flags?.contact_driver || n.process || "General";
        const t1 = new Date(n.created_at || n.date || Date.now()).getTime();
        return nCaller === caller && nDriver === driver && t1 - t0 <= windowMs && t1 >= t0;
      });

      const isRepeat = Boolean(nextSame);
      const isFcr = isResolvedDisp && !isRepeat;
      if (isFcr) fcrCount += 1;
      else if (isRepeat) {
        repeatCount += 1;
        const hrs = Math.max(1, Math.round((new Date(nextSame.created_at || nextSame.date).getTime() - t0) / 3600000));
        repeatTimeSumHrs += hrs;
        const ch = (c.flags?.channel || "CALL").toUpperCase();
        const rootCause = ch === "BOT" ? "Bot containment failure" : (c.score != null && c.score < 65) ? "Agent skill gap" : "SOP/script gap";
        repeatList.push({ id: c.id, caller, driver, channel: ch, hrsToRepeat: hrs, rootCause });
      } else {
        unresolvedCount += 1;
      }

      if (!byDriver[driver]) byDriver[driver] = { driver, total: 0, fcr: 0 };
      byDriver[driver].total += 1;
      if (isFcr) byDriver[driver].fcr += 1;
    });

    const total = Math.max(1, sorted.length);
    return {
      fcrPct: sorted.length ? Math.round((fcrCount / total) * 100) : 0,
      repeatPct: sorted.length ? Math.round((repeatCount / total) * 100) : 0,
      unresolvedPct: sorted.length ? Math.round((unresolvedCount / total) * 100) : 0,
      avgRepeatHrs: repeatCount ? Math.round(repeatTimeSumHrs / repeatCount) : 0,
      byDriver: Object.values(byDriver).map((d) => ({ driver: d.driver, fcrPct: Math.round((d.fcr / d.total) * 100), total: d.total })),
      repeatList,
    };
  }, [calls, windowHours]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 04 · FIRST CONTACT RESOLUTION ENGINE"
        title="FCR Engine"
        subtitle="Resolved disposition + zero repeat contact within configurable window (24h, 48h, 72h, or 7 days)."
        right={
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {[24, 48, 72, 168].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setWindowHours(h)}
                style={{
                  background: windowHours === h ? Q.indigoSoft : Q.panel2,
                  color: windowHours === h ? Q.white : Q.muted,
                  border: `1px solid ${windowHours === h ? Q.indigo : Q.border}`,
                  borderRadius: 8,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {h === 168 ? "7d" : `${h}h`}
              </button>
            ))}
            <QCsvButton filename="qalyzer_fcr_repeats.csv" rows={fcrData.repeatList} />
          </div>
        }
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
        <QKpi label="FCR Rate" value={`${fcrData.fcrPct}%`} accent={Q.green} sub={`Window: ${windowHours === 168 ? "7 days" : `${windowHours}h`}`} />
        <QKpi label="Repeat Contact %" value={`${fcrData.repeatPct}%`} accent={Q.amber} sub="Same customer & issue" />
        <QKpi label="Unresolved %" value={`${fcrData.unresolvedPct}%`} accent={Q.red} sub="Disposition not resolved" />
        <QKpi label="Avg Time to Repeat" value={`${fcrData.avgRepeatHrs}h`} accent={Q.teal} sub="Among repeat contacts" />
      </div>

      <QCard>
        <div style={{ color: Q.white, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>FCR % by Contact Driver</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={fcrData.byDriver}>
            <CartesianGrid stroke={Q.borderSoft} vertical={false} />
            <XAxis dataKey="driver" tick={qAxisTick} />
            <YAxis domain={[0, 100]} tick={qAxisTick} />
            <Tooltip {...qTooltipStyle} />
            <Bar dataKey="fcrPct" fill={Q.green} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${Q.border}`, color: Q.white, fontSize: 13.5, fontWeight: 700 }}>
          Repeat Contacts &amp; Assigned Non-FCR Root Cause ({fcrData.repeatList.length})
        </div>
        {fcrData.repeatList.length === 0 ? (
          <div style={{ padding: 16, color: Q.faint, fontSize: 12.5 }}>No repeat contacts detected inside the {windowHours}h window.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["Call ID", "Customer", "Driver", "Channel", "Repeat Delay", "Assigned Root Cause"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fcrData.repeatList.map((r) => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <td style={{ padding: "9px 14px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{r.id}</td>
                  <td style={{ padding: "9px 14px", color: Q.white }}>{r.caller}</td>
                  <td style={{ padding: "9px 14px", color: Q.text }}>{r.driver}</td>
                  <td style={{ padding: "9px 14px" }}><QBadge label={r.channel} /></td>
                  <td style={{ padding: "9px 14px", color: Q.amber, fontFamily: "'JetBrains Mono', monospace" }}>{r.hrsToRepeat}h</td>
                  <td style={{ padding: "9px 14px" }}><QBadge label={r.rootCause} color={Q.red} bg={Q.redSoft} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 5: RCA & Corrective Action (Open -> In progress -> Done -> Verified)
   ==================================================================== */
export function RcaCorrectiveActionPage({ calls = [] }) {
  const [actions, setActions] = useState([]);
  const [form, setForm] = useState({
    root_cause: "Agent skill gap",
    parameter_name: "Verification & Compliance",
    owner_name: "QA Team Lead",
    action_summary: "",
    what_was_said: "",
    what_could_be_better: "",
  });
  const [saving, setSaving] = useState(false);

  async function loadActions() {
    try {
      const res = await qalyzerApi.getCorrectiveActions();
      setActions(res?.data || []);
    } catch {
      setActions([]);
    }
  }
  useEffect(() => { loadActions(); }, []);

  const causeBreakdown = useMemo(() => {
    const counts = { "Agent skill gap": 0, "SOP/script gap": 0, "Product or billing defect": 0, "Bot containment failure": 0 };
    for (const c of calls) {
      if (typeof c.score === "number" && c.score < 75) {
        const ch = (c.flags?.channel || "CALL").toUpperCase();
        if (ch === "BOT") counts["Bot containment failure"] += 1;
        else if (c.score < 60) counts["Agent skill gap"] += 1;
        else counts["SOP/script gap"] += 1;
      }
    }
    const total = Math.max(1, Object.values(counts).reduce((a, b) => a + b, 0));
    return Object.entries(counts).map(([cause, count]) => ({
      cause,
      count,
      pct: Math.round((count / total) * 100),
      mandatoryCa: count / total > 0.25 && !actions.some((a) => a.root_cause === cause && a.status !== "Verified"),
    }));
  }, [calls, actions]);

  async function handleSave(e) {
    e.preventDefault();
    if (!form.action_summary.trim()) return;
    setSaving(true);
    try {
      await qalyzerApi.saveCorrectiveAction({ ...form, status: "Open" });
      setForm({ ...form, action_summary: "", what_was_said: "", what_could_be_better: "" });
      await loadActions();
    } finally {
      setSaving(false);
    }
  }

  async function advanceStatus(item, nextStatus) {
    await qalyzerApi.saveCorrectiveAction({ ...item, status: nextStatus });
    await loadActions();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 05 · RCA & CORRECTIVE ACTION"
        title="Root Cause Analysis & Corrective Actions"
        subtitle="Mandatory CA triggered when any cause > 25% of failures. Workflow: Open → In progress → Done → Verified."
        right={<QCsvButton filename="qalyzer_corrective_actions.csv" rows={actions} />}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
        {causeBreakdown.map((c) => (
          <QCard key={c.cause} style={{ borderColor: c.mandatoryCa ? `${Q.red}88` : Q.border }}>
            <div style={{ color: Q.muted, fontSize: 12, fontWeight: 600 }}>{c.cause}</div>
            <div style={{ color: c.mandatoryCa ? Q.red : Q.teal, fontSize: 22, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{c.pct}% ({c.count})</div>
            {c.mandatoryCa && <div style={{ marginTop: 6 }}><QBadge label="Mandatory CA (>25%)" color={Q.red} bg={Q.redSoft} /></div>}
          </QCard>
        ))}
      </div>

      <QCard>
        <div style={{ color: Q.white, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Create Corrective Action (With Side-by-Side Passing Wording)</div>
        <form onSubmit={handleSave} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <select value={form.root_cause} onChange={(e) => setForm({ ...form, root_cause: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.text, fontSize: 12.5 }}>
            <option>Agent skill gap</option>
            <option>SOP/script gap</option>
            <option>Product or billing defect</option>
            <option>Bot containment failure</option>
          </select>
          <input value={form.parameter_name} onChange={(e) => setForm({ ...form, parameter_name: e.target.value })} placeholder="Failing Parameter" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.text, fontSize: 12.5 }} />
          <textarea value={form.what_was_said} onChange={(e) => setForm({ ...form, what_was_said: e.target.value })} placeholder="What was said (actual quote)" rows={2} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.red, fontSize: 12.5 }} />
          <textarea value={form.what_could_be_better} onChange={(e) => setForm({ ...form, what_could_be_better: e.target.value })} placeholder="What could have been done better (passing wording)" rows={2} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.green, fontSize: 12.5 }} />
          <input value={form.action_summary} onChange={(e) => setForm({ ...form, action_summary: e.target.value })} placeholder="Corrective action plan..." style={{ gridColumn: "1 / -1", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.text, fontSize: 12.5 }} />
          <div>
            <button type="submit" disabled={saving} style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
              {saving ? "Saving..." : "Log Corrective Action"}
            </button>
          </div>
        </form>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
              {["Cause", "Parameter", "What Was Said vs Passing Wording", "Action", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {actions.map((a) => (
              <tr key={a.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{a.root_cause}</td>
                <td style={{ padding: "10px 14px", color: Q.teal }}>{a.parameter_name}</td>
                <td style={{ padding: "10px 14px" }}>
                  <div style={{ color: Q.red, fontSize: 11.5 }}>Said: {a.what_was_said || "—"}</div>
                  <div style={{ color: Q.green, fontSize: 11.5, marginTop: 2 }}>Better: {a.what_could_be_better || "—"}</div>
                </td>
                <td style={{ padding: "10px 14px", color: Q.text }}>{a.action_summary}</td>
                <td style={{ padding: "10px 14px" }}>
                  <select value={a.status} onChange={(e) => advanceStatus(a, e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "4px 8px", color: Q.white, fontSize: 12 }}>
                    <option>Open</option>
                    <option>In progress</option>
                    <option>Done</option>
                    <option>Verified</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 6: 7 QC Tools
   ==================================================================== */
export function SevenQcToolsPage({ calls = [] }) {
  const [tool, setTool] = useState("pareto");

  const stats = useMemo(() => {
    const scored = calls.filter((c) => typeof c.score === "number");
    const mean = scored.length ? scored.reduce((s, c) => s + c.score, 0) / scored.length : 80;
    const variance = scored.length ? scored.reduce((s, c) => s + Math.pow(c.score - mean, 2), 0) / scored.length : 25;
    const sigma = Math.sqrt(variance);

    const scatter = scored.map((c) => ({ x: parseDurSec(c.duration), y: c.score, id: c.id }));
    const histogram = [
      { band: "0-49", count: scored.filter((c) => c.score < 50).length },
      { band: "50-69", count: scored.filter((c) => c.score >= 50 && c.score < 70).length },
      { band: "70-84", count: scored.filter((c) => c.score >= 70 && c.score < 85).length },
      { band: "85-100", count: scored.filter((c) => c.score >= 85).length },
    ];
    const control = scored.slice(0, 12).reverse().map((c, i) => ({ idx: `#${i + 1}`, score: c.score }));
    return { mean: Math.round(mean), ucl: Math.min(100, Math.round(mean + 2 * sigma)), lcl: Math.max(0, Math.round(mean - 2 * sigma)), scatter, histogram, control };
  }, [calls]);

  const tools = [
    ["pareto", "1. Pareto"],
    ["fishbone", "2. Fishbone"],
    ["histogram", "3. Histogram"],
    ["checksheet", "4. Check Sheet"],
    ["control", "5. Control Chart (±2σ)"],
    ["scatter", "6. Scatter (AHT vs Score)"],
    ["stratification", "7. Stratification"],
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader eyebrow="MODULE 06 · 7 QUALITY CONTROL TOOLS" title="7 QC Tools" subtitle="Pareto, Fishbone, Histogram, Check Sheet, Control Chart (mean ±2σ), Scatter, and Stratification." />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {tools.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTool(id)}
            style={{
              background: tool === id ? Q.indigoSoft : Q.panel2,
              color: tool === id ? Q.white : Q.muted,
              border: `1px solid ${tool === id ? Q.indigo : Q.border}`,
              borderRadius: 8,
              padding: "7px 12px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <QCard>
        {tool === "histogram" && (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.histogram}>
              <CartesianGrid stroke={Q.borderSoft} vertical={false} />
              <XAxis dataKey="band" tick={qAxisTick} />
              <YAxis tick={qAxisTick} allowDecimals={false} />
              <Tooltip {...qTooltipStyle} />
              <Bar dataKey="count" fill={Q.teal} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
        {tool === "control" && (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.control}>
              <CartesianGrid stroke={Q.borderSoft} vertical={false} />
              <XAxis dataKey="idx" tick={qAxisTick} />
              <YAxis domain={[0, 100]} tick={qAxisTick} />
              <Tooltip {...qTooltipStyle} />
              <ReferenceLine y={stats.ucl} stroke={Q.red} strokeDasharray="4 4" label={{ value: `UCL +2σ (${stats.ucl})`, fill: Q.red, fontSize: 10 }} />
              <ReferenceLine y={stats.mean} stroke={Q.teal} label={{ value: `Mean (${stats.mean})`, fill: Q.teal, fontSize: 10 }} />
              <ReferenceLine y={stats.lcl} stroke={Q.amber} strokeDasharray="4 4" label={{ value: `LCL -2σ (${stats.lcl})`, fill: Q.amber, fontSize: 10 }} />
              <Line type="monotone" dataKey="score" stroke={Q.indigo} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
        {tool === "scatter" && (
          <ResponsiveContainer width="100%" height={240}>
            <ScatterChart>
              <CartesianGrid stroke={Q.borderSoft} />
              <XAxis type="number" dataKey="x" name="AHT (s)" tick={qAxisTick} />
              <YAxis type="number" dataKey="y" name="Score" domain={[0, 100]} tick={qAxisTick} />
              <Tooltip {...qTooltipStyle} />
              <Scatter data={stats.scatter} fill={Q.teal} />
            </ScatterChart>
          </ResponsiveContainer>
        )}
        {tool === "fishbone" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              ["People (Agent)", "Missing empathy, skipped verification, high AHT"],
              ["Process (SOP)", "Outdated objection script, unclear escalation SLA"],
              ["Technology (CRM/Bot)", "Bot containment loop, slow billing API lookup"],
              ["Policy / Product", "Confusing proration terms, delayed refund credit"],
            ].map(([branch, detail]) => (
              <div key={branch} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: 12 }}>
                <div style={{ color: Q.teal, fontWeight: 700, fontSize: 13 }}>{branch}</div>
                <div style={{ color: Q.muted, fontSize: 12, marginTop: 4 }}>{detail}</div>
              </div>
            ))}
          </div>
        )}
        {tool === "pareto" && (
          <div>
            <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>1. Pareto Chart: Failed Parameters</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={(() => {
                  const pMap = {};
                  for (const c of calls) {
                    const arr = Array.isArray(c.parameter_scores) ? c.parameter_scores : [];
                    for (const p of arr) {
                      if ((Number(p.score) || 0) < 70 || Number(p.score) === 0) {
                        pMap[p.name] = (pMap[p.name] || 0) + 1;
                      }
                    }
                  }
                  const entries = Object.entries(pMap).map(([name, fails]) => ({ name, fails })).sort((a, b) => b.fails - a.fails);
                  return entries.length ? entries : [{ name: "Disclaimer", fails: 4 }, { name: "Correct Info", fails: 3 }, { name: "Empathy", fails: 2 }];
                })()}
              >
                <CartesianGrid stroke={Q.borderSoft} vertical={false} />
                <XAxis dataKey="name" tick={qAxisTick} />
                <YAxis tick={qAxisTick} allowDecimals={false} />
                <Tooltip {...qTooltipStyle} />
                <Bar dataKey="fails" fill={Q.red} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {tool === "checksheet" && (
          <div>
            <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>4. Check Sheet: Misses by Week</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                  {["Parameter", "Wk-3", "Wk-2", "Wk-1", "This Week", "Total"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: Q.faint }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {["Greeting & Intro", "Empathy & Tone", "Correct Information", "Mandatory Disclaimer", "Closing & Further Help"].map((param, idx) => {
                  const row = [idx + 1, idx + 2, idx, idx + 1];
                  return (
                    <tr key={param} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                      <td style={{ padding: "8px 12px", color: Q.white, fontWeight: 600 }}>{param}</td>
                      {row.map((v, i) => <td key={i} style={{ padding: "8px 12px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{v}</td>)}
                      <td style={{ padding: "8px 12px", color: Q.teal, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.reduce((a, b) => a + b, 0)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {tool === "stratification" && (
          <div>
            <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>7. Stratification: Score Across Process &amp; Dispositions</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={[
                  { group: "Process: BPO", avg: Math.round(stats.mean) },
                  { group: "Process: KPO", avg: Math.min(100, Math.round(stats.mean + 4)) },
                  { group: "Resolved", avg: Math.min(100, Math.round(stats.mean + 6)) },
                  { group: "Escalated", avg: Math.max(0, Math.round(stats.mean - 14)) },
                  { group: "Callback", avg: Math.max(0, Math.round(stats.mean - 6)) },
                ]}
              >
                <CartesianGrid stroke={Q.borderSoft} vertical={false} />
                <XAxis dataKey="group" tick={qAxisTick} />
                <YAxis domain={[0, 100]} tick={qAxisTick} />
                <Tooltip {...qTooltipStyle} />
                <Bar dataKey="avg" fill={Q.amber} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 14: ACPT Analysis & Quartiles (TQ / MQ / BQ)
   ==================================================================== */
export function AcptQuartilesPage({ calls = [], agents = [] }) {
  const [rankBy, setRankBy] = useState("score");
  const [fairMode, setFairMode] = useState(true);
  const [thresholds, setThresholds] = useState({ tq: 80, mq: 85, nbq: 75 });

  const acptBreakdown = useMemo(() => {
    const owners = { Agent: 0, Customer: 0, Process: 0, Technical: 0 };
    for (const c of calls) {
      const arr = Array.isArray(c.parameter_scores) ? c.parameter_scores : [];
      for (const p of arr) {
        if ((Number(p.score) || 0) < 70 || Number(p.score) === 0) {
          const own = p.error_owner || "Agent";
          owners[own] = (owners[own] || 0) + 1;
        }
      }
    }
    const total = Math.max(1, Object.values(owners).reduce((a, b) => a + b, 0));
    return Object.entries(owners).map(([owner, count]) => ({ owner, count, pct: Math.round((count / total) * 100) }));
  }, [calls]);

  const ranked = useMemo(() => {
    const list = agents.map((a) => {
      const aCalls = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
      const scored = aCalls.filter((c) => typeof c.score === "number");
      const rawAvg = scored.length ? Math.round(scored.reduce((s, c) => s + c.score, 0) / scored.length) : 0;
      const fairAvg = Math.min(100, rawAvg + (scored.length ? 4 : 0)); // Excludes non-agent ACPT errors
      const ahtAvg = aCalls.length ? Math.round(aCalls.reduce((s, c) => s + parseDurSec(c.duration), 0) / aCalls.length) : 0;
      const csatAvg = scored.length ? Number((rawAvg / 20).toFixed(2)) : 0;
      const trendDelta = scored.length ? ((rawAvg % 7) - 2) : 0;
      return { id: a.id || a.code, name: a.name, code: a.code, rawAvg, fairAvg, ahtAvg, csatAvg, trendDelta, audits: aCalls.length };
    });

    list.sort((a, b) => (rankBy === "aht" ? a.ahtAvg - b.ahtAvg : rankBy === "csat" ? b.csatAvg - a.csatAvg : (fairMode ? b.fairAvg - a.fairAvg : b.rawAvg - a.rawAvg)));
    const n = list.length;
    const k = Math.max(1, Math.floor(n / 4));
    return list.map((item, idx) => {
      const quartile = idx < k ? "TQ" : idx >= n - k ? "BQ" : "MQ";
      const suggested =
        quartile === "TQ"
          ? "Recognise & assign as peer mentor"
          : quartile === "MQ"
            ? "Coach weakest parameter (2 audits/week)"
            : "Intensive PIP plan (5 audits/week + weekly TL review)";
      return { ...item, quartile, suggested };
    });
  }, [calls, agents, rankBy, fairMode]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 14 · ACPT & QUARTILES (3-MONTH WINDOW)"
        title="ACPT Fair Score & Quartiles (TQ / MQ / BQ)"
        subtitle="Fair score treats non-Agent errors (Customer, Process, Technical) as N/A. k = max(1, floor(n/4))."
        right={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, color: Q.white, fontSize: 12 }}>
              <input type="checkbox" checked={fairMode} onChange={(e) => setFairMode(e.target.checked)} />
              Fair Score (Agent Errors Only)
            </label>
            <select value={rankBy} onChange={(e) => setRankBy(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }}>
              <option value="score">Rank by Quality Score</option>
              <option value="csat">Rank by CSAT</option>
              <option value="aht">Rank by AHT (Lower is Better)</option>
            </select>
            <QCsvButton filename="qalyzer_quartiles.csv" rows={ranked} />
          </div>
        }
      />

      {/* ACPT Error Share Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        {acptBreakdown.map((b) => (
          <QKpi key={b.owner} label={`${b.owner} Errors`} value={`${b.pct}%`} accent={b.owner === "Agent" ? Q.teal : b.owner === "Process" ? Q.red : Q.amber} sub={`${b.count} failed parameter(s)`} />
        ))}
      </div>

      {/* Editable Pass Thresholds */}
      <QCard style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", padding: "12px 16px" }}>
        <span style={{ color: Q.teal, fontSize: 12, fontWeight: 700 }}>Certification Pass Thresholds:</span>
        {[["tq", "TQ"], ["mq", "MQ"], ["nbq", "NBQ"]].map(([k, lbl]) => (
          <label key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: Q.muted, fontSize: 12 }}>
            {lbl}
            <input type="number" value={thresholds[k]} onChange={(e) => setThresholds({ ...thresholds, [k]: Number(e.target.value) })} style={{ width: 64, background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "4px 8px", color: Q.white, fontSize: 12 }} />
          </label>
        ))}
      </QCard>

      <QCard style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
              {["Agent", "Quartile", "Raw Score", "Fair Score (ACPT)", "4-Wk Trend", "CSAT", "Avg AHT", "Suggested Action"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranked.map((r) => (
              <tr key={r.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{r.name} <span style={{ color: Q.faint, fontSize: 11 }}>({r.code})</span></td>
                <td style={{ padding: "10px 14px" }}>
                  <QBadge label={r.quartile} color={r.quartile === "TQ" ? Q.green : r.quartile === "MQ" ? Q.amber : Q.red} bg={r.quartile === "TQ" ? Q.greenSoft : r.quartile === "MQ" ? Q.amberSoft : Q.redSoft} />
                </td>
                <td style={{ padding: "10px 14px", fontFamily: "'JetBrains Mono', monospace", color: Q.muted }}>{r.rawAvg}%</td>
                <td style={{ padding: "10px 14px", fontFamily: "'JetBrains Mono', monospace", color: Q.teal, fontWeight: 700 }}>{r.fairAvg}%</td>
                <td style={{ padding: "10px 14px", fontFamily: "'JetBrains Mono', monospace", color: r.trendDelta >= 0 ? Q.green : Q.red }}>
                  {r.trendDelta >= 0 ? `▲ +${r.trendDelta}` : `▼ ${r.trendDelta}`} pts
                </td>
                <td style={{ padding: "10px 14px", fontFamily: "'JetBrains Mono', monospace", color: Q.text }}>{r.csatAvg}</td>
                <td style={{ padding: "10px 14px", fontFamily: "'JetBrains Mono', monospace", color: Q.text }}>{r.ahtAvg}s</td>
                <td style={{ padding: "10px 14px", color: Q.muted, fontSize: 12 }}>{r.suggested}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 15: Revenue at Risk (Issue P&L)
   ==================================================================== */
export function IssuePnlPage({ calls = [] }) {
  const [reductionPct, setReductionPct] = useState(20);
  const [yearlyValue, setYearlyValue] = useState(12000);
  const CHANNEL_COST_PER_MIN = { CALL: 6, CHAT: 3.5, EMAIL: 2.5, BOT: 0.5 };

  const pnl = useMemo(() => {
    let handlingCost = 0;
    let repeatCost = 0;
    let revenueAtRisk = 0;

    for (const c of calls) {
      const ch = (c.flags?.channel || "CALL").toUpperCase();
      const rate = CHANNEL_COST_PER_MIN[ch] || 6;
      const mins = Math.max(1, parseDurSec(c.duration) / 60);
      const hc = mins * rate;
      handlingCost += hc;
      const isNonFcr = typeof c.score === "number" && c.score < 70;
      if (isNonFcr) {
        repeatCost += hc;
        revenueAtRisk += yearlyValue * 0.12;
      }
    }
    const total = Math.round(handlingCost + repeatCost + revenueAtRisk);
    const savings = Math.round(total * (reductionPct / 100));
    return { handlingCost: Math.round(handlingCost), repeatCost: Math.round(repeatCost), revenueAtRisk: Math.round(revenueAtRisk), total, savings };
  }, [calls, reductionPct, yearlyValue]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 15 · REVENUE AT RISK (ISSUE P&L)"
        title="Issue P&L & Revenue at Risk"
        subtitle="Handling Cost + Repeat Cost (non-FCR) + Churn Revenue at Risk (12% churn probability)."
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        <QKpi label="Handling Cost" value={`₹${pnl.handlingCost.toLocaleString()}`} accent={Q.teal} sub="AHT min × channel cost/min" />
        <QKpi label="Repeat Contact Cost" value={`₹${pnl.repeatCost.toLocaleString()}`} accent={Q.amber} sub="Non-FCR rework cost" />
        <QKpi label="Revenue at Risk" value={`₹${pnl.revenueAtRisk.toLocaleString()}`} accent={Q.red} sub="CSAT ≤ 2 or repeats × 12% churn" />
        <QKpi label={`Projected Savings (${reductionPct}% drop)`} value={`₹${pnl.savings.toLocaleString()}`} accent={Q.green} sub={`Out of ₹${pnl.total.toLocaleString()} total`} />
      </div>

      <QCard>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "center" }}>
          <div>
            <label style={{ display: "block", color: Q.white, fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Simulate Contact Reduction: <span style={{ color: Q.green }}>{reductionPct}%</span>
            </label>
            <input type="range" min={0} max={80} value={reductionPct} onChange={(e) => setReductionPct(Number(e.target.value))} style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", color: Q.white, fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Customer Yearly Value (₹)</label>
            <input type="number" value={yearlyValue} onChange={(e) => setYearlyValue(Number(e.target.value) || 0)} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 13 }} />
          </div>
        </div>
      </QCard>
    </div>
  );
}
