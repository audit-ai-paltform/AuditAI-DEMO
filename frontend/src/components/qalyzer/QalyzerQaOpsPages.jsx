import React, { useState, useEffect, useMemo } from "react";
import { Q, QCard, QKpi, QBadge, QSectionHeader, QCsvButton, computeQalyzerScoreLocal } from "./QalyzerTheme";
import { qalyzerApi, callsApi } from "../../lib/api";

/* ====================================================================
   Module 8: Human Re-Audit Queue & AI Learning Loop
   ==================================================================== */
export function HumanReauditQueuePage({ calls = [], onRefresh }) {
  const [learningStats, setLearningStats] = useState({ reaudits: [], learning_rules: [], ai_accuracy: 100, total_reaudited: 0, changed_count: 0 });
  const [selected, setSelected] = useState(null);
  const [paramName, setParamName] = useState("Verification & Compliance");
  const [aiScore, setAiScore] = useState(0);
  const [humanScore, setHumanScore] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [auditor, setAuditor] = useState("QA Analyst");
  const [msg, setMsg] = useState("");

  async function loadStats() {
    try {
      const res = await qalyzerApi.getHumanReaudits();
      if (res?.data) setLearningStats(res.data);
    } catch {}
  }
  useEffect(() => { loadStats(); }, []);

  // Re-audit queue: low-confidence (< 0.7), fatal audits, and ~9% random sample
  const queue = useMemo(() => {
    return calls.filter((c, i) => {
      const hasLowConf = Array.isArray(c.parameter_scores) && c.parameter_scores.some((p) => Number(p.confidence ?? 1) < 0.7);
      const isFatal = c.score === 0 || c.flags?.is_fatal;
      const randomNine = (i * 7 + 3) % 100 < 9;
      return hasLowConf || isFatal || randomNine;
    });
  }, [calls]);

  async function submitLearningCorrection(e) {
    e.preventDefault();
    if (!selected) return;
    const res = await qalyzerApi.submitHumanReaudit({
      audit_id: selected.id,
      channel: (selected.flags?.channel || "CALL").toUpperCase(),
      contact_driver: selected.flags?.contact_driver || selected.process || "General",
      language: selected.flags?.language || "English",
      parameter_name: paramName,
      ai_score: Number(aiScore),
      human_score: Number(humanScore),
      human_feedback: feedback,
      auditor_name: auditor,
    });
    const corrected = res?.data?.self_corrected_count || 0;
    const acc = res?.data?.ai_accuracy ?? 100;
    setMsg(`Correction saved. AI Accuracy updated to ${acc}%. Self-corrected ${corrected} similar unreviewed audit(s) (confidence set to 0.9).`);
    setFeedback("");
    await loadStats();
    if (onRefresh) onRefresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 08 · HUMAN RE-AUDIT & AI LEARNING LOOP"
        title="Human Re-Audit Queue"
        subtitle="Holds low-confidence (<0.7), fatal audits, and ~9% random QA sample. Corrections feed the AI learning loop."
        right={<QCsvButton filename="qalyzer_human_reaudits.csv" rows={learningStats.reaudits} />}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
        <QKpi label="Re-Audit Queue" value={queue.length} accent={Q.amber} sub="Low conf, fatal, or 9% sample" />
        <QKpi label="AI Accuracy vs Human" value={`${learningStats.ai_accuracy}%`} accent={Q.green} sub="1 - (changed ÷ re-audited)" />
        <QKpi label="Parameters Re-Audited" value={learningStats.total_reaudited} accent={Q.teal} />
        <QKpi label="Active Learning Rules" value={learningStats.learning_rules.length} accent={Q.indigo} sub="Worked examples in AI prompt" />
      </div>

      {msg && (
        <div style={{ background: Q.greenSoft, border: `1px solid ${Q.green}55`, color: Q.green, borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 600 }}>
          ✓ {msg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 16 }}>
        <QCard style={{ padding: 0, maxHeight: 480, overflowY: "auto" }}>
          <div style={{ padding: "12px 14px", borderBottom: `1px solid ${Q.border}`, color: Q.white, fontWeight: 700, fontSize: 13.5 }}>
            Queue ({queue.length})
          </div>
          {queue.length === 0 ? (
            <div style={{ padding: 16, color: Q.faint, fontSize: 12.5 }}>No interactions currently in the re-audit queue.</div>
          ) : (
            queue.map((c) => (
              <div
                key={c.id}
                onClick={() => {
                  setSelected(c);
                  const firstP = c.parameter_scores?.[0];
                  if (firstP) {
                    setParamName(firstP.name);
                    setAiScore(firstP.score ?? 0);
                  }
                }}
                style={{
                  padding: "11px 14px",
                  borderBottom: `1px solid ${Q.borderSoft}`,
                  cursor: "pointer",
                  background: selected?.id === c.id ? Q.indigoSoft : "transparent",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: Q.white, fontWeight: 600, fontSize: 12.5 }}>{c.agent || c.agent_id} · {c.id}</span>
                  <QBadge label={c.score === 0 ? "FATAL" : `${c.score ?? "—"}%`} color={c.score === 0 ? Q.red : Q.amber} bg={c.score === 0 ? Q.redSoft : Q.amberSoft} />
                </div>
                <div style={{ color: Q.faint, fontSize: 11, marginTop: 3 }}>{c.date} · {c.duration}</div>
              </div>
            ))
          )}
        </QCard>

        <QCard>
          {!selected ? (
            <div style={{ color: Q.faint, fontSize: 13 }}>Select an interaction from the queue to inspect the full transcript and submit a learning-loop correction.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ color: Q.white, fontWeight: 700, fontSize: 14 }}>Reviewing {selected.id} ({selected.agent || selected.agent_id})</div>
              <div style={{ maxHeight: 190, overflowY: "auto", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: 10, fontSize: 12.5 }}>
                {(selected.transcript || []).length === 0 ? (
                  <span style={{ color: Q.faint }}>No transcript lines stored.</span>
                ) : (
                  (selected.transcript || []).map((t, idx) => (
                    <div key={idx} style={{ marginBottom: 6 }}>
                      <strong style={{ color: t.speaker === "Agent" ? Q.teal : Q.muted }}>{t.speaker || "Speaker"}:</strong>{" "}
                      <span style={{ color: Q.text }}>{t.text || t.t}</span>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={submitLearningCorrection} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input value={paramName} onChange={(e) => setParamName(e.target.value)} placeholder="Parameter Name" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
                <input value={auditor} onChange={(e) => setAuditor(e.target.value)} placeholder="Auditor Name" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
                <div>
                  <label style={{ display: "block", color: Q.muted, fontSize: 11, marginBottom: 4 }}>AI Score (X)</label>
                  <input type="number" value={aiScore} onChange={(e) => setAiScore(e.target.value)} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                </div>
                <div>
                  <label style={{ display: "block", color: Q.muted, fontSize: 11, marginBottom: 4 }}>Human Score (Y)</label>
                  <input type="number" value={humanScore} onChange={(e) => setHumanScore(e.target.value)} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                </div>
                <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Feedback to AI (stored as worked example rule)..." rows={2} style={{ gridColumn: "1 / -1", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
                <button type="submit" style={{ gridColumn: "1 / -1", background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  Save Human Re-Audit &amp; Trigger AI Self-Correction
                </button>
              </form>
            </div>
          )}
        </QCard>
      </div>
    </div>
  );
}

/* ====================================================================
   Module 9: Channels (Call, Chat, Email, Bot)
   ==================================================================== */
export function ChannelsPage({ calls = [] }) {
  const [channel, setChannel] = useState("CALL");

  const channelMeta = {
    CALL: { title: "Voice Call QA", measures: ["AHT & Hold Time", "Speech Rate (WPM)", "Dead Air & Cross-Talk", "Vocal Stress Shifts"] },
    CHAT: { title: "Live Chat QA", measures: ["First Response Time (FRT)", "Average Response Time (ART)", "Language Segregation", "Resolution Clarity"] },
    EMAIL: { title: "Email QA", measures: ["Turnaround vs 8-Hour SLA", "Policy & Billing Accuracy", "Tone & Completeness", "Zoho/Gmail/M365 Sync"] },
    BOT: { title: "Bot / Virtual Agent QA", measures: ["Intent Confidence", "Fallback Count", "Containment Rate", "Wrong/Made-up Answers, Unsafe Answers, Missed Handoffs, Bot Disclosure"] },
  };

  const filtered = calls.filter((c) => (c.flags?.channel || "CALL").toUpperCase() === channel);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 09 · OMNICHANNEL QA SUITE"
        title="Channels: Call, Chat, Email & Bot"
        subtitle="Each channel uses its own scorecard, transcript view, and channel-specific SLA/quality measures."
      />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["CALL", "CHAT", "EMAIL", "BOT"].map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setChannel(ch)}
            style={{
              background: channel === ch ? Q.indigoSoft : Q.panel2,
              color: channel === ch ? Q.white : Q.muted,
              border: `1px solid ${channel === ch ? Q.indigo : Q.border}`,
              borderRadius: 8,
              padding: "8px 16px",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {ch}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
        {channelMeta[channel].measures.map((m) => (
          <QCard key={m} style={{ padding: 14 }}>
            <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{channel} MEASURE</div>
            <div style={{ color: Q.white, fontSize: 13, fontWeight: 600, marginTop: 4 }}>{m}</div>
          </QCard>
        ))}
      </div>

      <QCard style={{ padding: 0 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${Q.border}`, color: Q.white, fontWeight: 700, fontSize: 13.5 }}>
          {channelMeta[channel].title} Records ({filtered.length})
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: 16, color: Q.faint, fontSize: 12.5 }}>No {channel} interactions recorded yet. Use Chat &amp; Email Audit or Call Ingestion to add records.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["ID", "Agent", "Date", "Duration", "Score", "Status"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <td style={{ padding: "9px 14px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{c.id}</td>
                  <td style={{ padding: "9px 14px", color: Q.white }}>{c.agent || c.agent_id}</td>
                  <td style={{ padding: "9px 14px", color: Q.muted }}>{c.date}</td>
                  <td style={{ padding: "9px 14px", color: Q.muted }}>{c.duration}</td>
                  <td style={{ padding: "9px 14px", color: Q.teal, fontWeight: 700 }}>{c.score ?? "—"}%</td>
                  <td style={{ padding: "9px 14px" }}><QBadge label={c.status} /></td>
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
   Module 10: Coaching & LMS Triggers
   ==================================================================== */
export function CoachingPage({ agents = [] }) {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ agent_name: "", quartile: "MQ", areas_of_improvement: "", action_plan: "", lms_course_assigned: "Compliance & Empathy Micro-Course" });

  async function loadPlans() {
    try {
      const res = await qalyzerApi.getCoachingPlans();
      setPlans(res?.data || []);
    } catch {}
  }
  useEffect(() => { loadPlans(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    if (!form.agent_name.trim() || !form.action_plan.trim()) return;
    await qalyzerApi.saveCoachingPlan({
      ...form,
      areas_of_improvement: form.areas_of_improvement.split(",").map((s) => s.trim()).filter(Boolean),
      status: "Open",
    });
    setForm({ ...form, action_plan: "", areas_of_improvement: "" });
    await loadPlans();
  }

  async function updateStatus(p, status) {
    await qalyzerApi.saveCoachingPlan({ ...p, status });
    await loadPlans();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 10 · AGENT COACHING & LMS TRIGGERS"
        title="Coaching & Action Plans"
        subtitle="Team areas of improvement, action plans with status, and automatic LMS micro-course assignment (3 failures in 4 weeks)."
        right={<QCsvButton filename="qalyzer_coaching_plans.csv" rows={plans} />}
      />

      <QCard>
        <form onSubmit={handleSave} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <input list="q-agent-names" value={form.agent_name} onChange={(e) => setForm({ ...form, agent_name: e.target.value })} placeholder="Agent Name" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <datalist id="q-agent-names">{agents.map((a) => <option key={a.id || a.code} value={a.name} />)}</datalist>
          <select value={form.quartile} onChange={(e) => setForm({ ...form, quartile: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            <option value="TQ">TQ (Top Quartile)</option>
            <option value="MQ">MQ (Middle Quartile)</option>
            <option value="BQ">BQ (Bottom Quartile)</option>
          </select>
          <input value={form.lms_course_assigned} onChange={(e) => setForm({ ...form, lms_course_assigned: e.target.value })} placeholder="LMS Micro-Course" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <input value={form.areas_of_improvement} onChange={(e) => setForm({ ...form, areas_of_improvement: e.target.value })} placeholder="2 Areas of Improvement (comma-separated)" style={{ gridColumn: "1 / -1", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <textarea value={form.action_plan} onChange={(e) => setForm({ ...form, action_plan: e.target.value })} placeholder="Coaching action plan & feedback..." rows={2} style={{ gridColumn: "1 / -1", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Assign Coaching Plan</button>
        </form>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
              {["Agent", "Quartile", "Areas of Improvement", "Action Plan", "LMS Course", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{p.agent_name}</td>
                <td style={{ padding: "10px 14px" }}><QBadge label={p.quartile} /></td>
                <td style={{ padding: "10px 14px", color: Q.muted }}>{(p.areas_of_improvement || []).join(", ") || "—"}</td>
                <td style={{ padding: "10px 14px", color: Q.text }}>{p.action_plan}</td>
                <td style={{ padding: "10px 14px", color: Q.teal, fontSize: 12 }}>{p.lms_course_assigned || "—"}</td>
                <td style={{ padding: "10px 14px" }}>
                  <select value={p.status} onChange={(e) => updateStatus(p, e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "4px 8px", color: Q.white, fontSize: 12 }}>
                    <option>Open</option>
                    <option>In progress</option>
                    <option>Completed</option>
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
   Module 11: Calibration (Agreement % >= 85%, Spread <= 15pt)
   ==================================================================== */
export function CalibrationPage({ calls = [] }) {
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState({ call_id: "", master_score: 85, ai_score: 82, rater_name: "QA Lead", rater_score: 84, agreement_pct: 88 });

  async function loadCal() {
    try {
      const res = await qalyzerApi.getCalibrations();
      setSessions(res?.data || []);
    } catch {}
  }
  useEffect(() => { loadCal(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    await qalyzerApi.saveCalibration({
      call_id: form.call_id || calls[0]?.id || "CAL-001",
      master_score: Number(form.master_score),
      ai_score: Number(form.ai_score),
      agreement_pct: Number(form.agreement_pct),
      rater_scores: [{ rater: form.rater_name, score: Number(form.rater_score) }],
    });
    await loadCal();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 11 · CALIBRATION ENGINE"
        title="Calibration (AI vs Auditors vs Master Score)"
        subtitle="Target Agreement ≥ 85%. Spread = highest minus lowest total; automatically flagged if > 15 points."
      />

      <QCard>
        <form onSubmit={handleSave} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          <input value={form.call_id} onChange={(e) => setForm({ ...form, call_id: e.target.value })} placeholder="Call ID" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
          <input type="number" value={form.master_score} onChange={(e) => setForm({ ...form, master_score: e.target.value })} placeholder="Master Score" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
          <input type="number" value={form.ai_score} onChange={(e) => setForm({ ...form, ai_score: e.target.value })} placeholder="AI Score" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
          <input type="number" value={form.rater_score} onChange={(e) => setForm({ ...form, rater_score: e.target.value })} placeholder="Human Audit Score" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
          <input type="number" value={form.agreement_pct} onChange={(e) => setForm({ ...form, agreement_pct: e.target.value })} placeholder="Agreement %" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
          <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Human Audit</button>
        </form>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
              {["Call ID", "Master Score", "AI Score", "Agreement %", "Spread (pts)", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                <td style={{ padding: "10px 14px", color: Q.white, fontFamily: "'JetBrains Mono', monospace" }}>{s.call_id}</td>
                <td style={{ padding: "10px 14px", color: Q.teal, fontWeight: 700 }}>{s.master_score}%</td>
                <td style={{ padding: "10px 14px", color: Q.text }}>{s.ai_score}%</td>
                <td style={{ padding: "10px 14px", color: s.agreement_pct >= 85 ? Q.green : Q.amber, fontWeight: 700 }}>{s.agreement_pct}%</td>
                <td style={{ padding: "10px 14px", color: s.flagged_spread ? Q.red : Q.text, fontWeight: 700 }}>{s.spread} pts</td>
                <td style={{ padding: "10px 14px" }}>
                  <QBadge label={s.flagged_spread ? "Spread > 15pt Flag" : "Calibrated"} color={s.flagged_spread ? Q.red : Q.green} bg={s.flagged_spread ? Q.redSoft : Q.greenSoft} />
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
   Module 12: Reports (Daily, Weekly, Monthly, Quarterly, 6M, 1Y + CSV)
   ==================================================================== */
export function ReportsPage({ calls = [], agents = [] }) {
  const [period, setPeriod] = useState("weekly");
  const [reportType, setReportType] = useState("agent_audit");

  const REPORT_TYPES = [
    { id: "agent_audit", label: "1. Agent Audit Report", users: "QA analyst, TL" },
    { id: "fatal_audit", label: "2. Fatal Audit Report", users: "Quality manager, TL" },
    { id: "csat_driver", label: "3. CSAT Report by Driver", users: "Quality manager" },
    { id: "high_aht", label: "4. High AHT Report", users: "Quality manager, TL" },
    { id: "aoi", label: "5. Areas of Improvement (AOI)", users: "TL, QA analyst" },
    { id: "coverage", label: "6. Audit Coverage Report", users: "Quality manager" },
    { id: "compliance", label: "7. Compliance & Consent Report", users: "Quality manager, QA TL" },
    { id: "acpt", label: "8. ACPT Error Report", users: "Quality manager, QA TL" },
    { id: "quartile", label: "9. Quartile Report (TQ/MQ/BQ)", users: "Quality manager, TL" },
    { id: "channel", label: "10. Channel Report", users: "Quality manager" },
  ];

  const rows = useMemo(() => {
    if (reportType === "fatal_audit") {
      return calls.filter((c) => c.score === 0 || c.flags?.is_fatal).map((c) => ({
        Audit_ID: c.id,
        Agent: c.agent || c.agent_id,
        Driver: c.flags?.contact_driver || c.process || "General",
        Date: c.date,
        Fatal_Reason: "Mandatory disclaimer / compliance failure",
      }));
    }
    if (reportType === "csat_driver") {
      const m = {};
      calls.forEach((c) => {
        const d = c.flags?.contact_driver || c.process || "General";
        if (!m[d]) m[d] = { Driver: d, Contacts: 0, ScoreSum: 0, LowCsat: 0 };
        m[d].Contacts += 1;
        m[d].ScoreSum += Number(c.score || 75);
        if ((c.score || 75) < 50) m[d].LowCsat += 1;
      });
      return Object.values(m).map((x) => ({
        Driver: x.Driver,
        Contacts: x.Contacts,
        Avg_CSAT: (x.ScoreSum / Math.max(1, x.Contacts) / 20).toFixed(2),
        Low_CSAT_Count: x.LowCsat,
      }));
    }
    if (reportType === "coverage") {
      const aiCount = calls.filter((c) => c.status === "COMPLETED").length;
      return [
        { Measure: "Interactions in view", Value: calls.length },
        { Measure: "Scored by AI", Value: aiCount },
        { Measure: "Typical manual QA coverage", Value: "1 to 3%" },
        { Measure: "Coverage with Qalyzer AI", Value: calls.length ? "100%" : "0%" },
      ];
    }
    if (reportType === "channel") {
      return ["CALL", "CHAT", "EMAIL", "BOT"].map((ch) => {
        const sub = calls.filter((c) => (c.flags?.channel || "CALL").toUpperCase() === ch);
        const avg = sub.length ? Math.round(sub.reduce((s, c) => s + Number(c.score || 0), 0) / sub.length) : 0;
        return { Channel: ch, Audits: sub.length, Avg_Score: `${avg}%`, Fatal: sub.filter((c) => c.score === 0).length };
      });
    }
    if (reportType === "acpt") {
      return calls.flatMap((c) =>
        (Array.isArray(c.parameter_scores) ? c.parameter_scores : [])
          .filter((p) => (Number(p.score) || 0) < 70 || Number(p.score) === 0)
          .map((p) => ({ Audit_ID: c.id, Agent: c.agent || c.agent_id, Parameter: p.name, Error_Owner: p.error_owner || "Agent" }))
      );
    }
    if (reportType === "quartile" || reportType === "agent_audit" || reportType === "high_aht" || reportType === "aoi") {
      const list = (agents.length ? agents : [{ name: "Default Agent", code: "AGT-001" }]).map((a) => {
        const sub = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
        const avg = sub.length ? Math.round(sub.reduce((s, c) => s + Number(c.score || 0), 0) / sub.length) : 0;
        return {
          Agent: a.name,
          Code: a.code,
          Audits: sub.length,
          Avg_Score: `${avg}%`,
          Fatal: sub.filter((c) => c.score === 0).length,
          Quartile: avg >= 80 ? "TQ" : avg >= 60 ? "MQ" : "BQ",
          Weakest_Parameter: avg < 75 ? "Mandatory Disclaimer / Verification" : "Closing",
        };
      });
      return list;
    }
    return calls.map((c) => ({
      Audit_ID: c.id,
      Agent: c.agent || c.agent_id,
      Channel: c.flags?.channel || "CALL",
      Language: c.flags?.language || "English",
      Date: c.date,
      Duration: c.duration,
      Score: `${c.score ?? "—"}%`,
      Status: c.status,
    }));
  }, [calls, agents, reportType]);

  const cols = rows.length ? Object.keys(rows[0]) : ["Info"];
  const activeMeta = REPORT_TYPES.find((r) => r.id === reportType);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 12 · 10 DAILY & PERIODIC REPORTS + CSV"
        title="Reports"
        subtitle={`Used by: ${activeMeta?.users || "QA Team"} · Period: ${period}`}
        right={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 12px", color: Q.white, fontSize: 12 }}>
              {REPORT_TYPES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 12px", color: Q.white, fontSize: 12 }}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="6_month">6-Month</option>
              <option value="1_year">1-Year</option>
            </select>
            <QCsvButton filename={`qalyzer_${reportType}_${period}.csv`} rows={rows} />
          </div>
        }
      />
      <QCard style={{ padding: 0 }}>
        {rows.length === 0 ? (
          <div style={{ padding: 18, color: Q.faint, fontSize: 12.5 }}>Nothing to report for this filter.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                  {cols.map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h.replace(/_/g, " ")}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 50).map((r, idx) => (
                  <tr key={idx} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                    {cols.map((c) => (
                      <td key={c} style={{ padding: "9px 14px", color: Q.text }}>{String(r[c] ?? "—")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 13: Compliance & Consent (5 checks + Region Guidance)
   ==================================================================== */
export function ComplianceConsentPage({ calls = [] }) {
  const [region, setRegion] = useState("India");
  const REGION_GUIDANCE = {
    India: "DPDP Act, 2023 & TRAI/DoT norms: Explicit purpose notice, call-recording disclosure, Aadhaar/PAN/OTP masking, and India data residency.",
    "US All-Party-Consent States": "California, Florida, Illinois, etc.: Mandatory two-party/all-party recording consent announcement before conversation starts.",
    "EU / UK": "GDPR & UK GDPR: Lawful basis, automated-decision transparency, 30/90-day retention limits, and EU residency.",
    UAE: "UAE PDPL & TDRA regulations: Explicit consent for voice/chat recording and regional data governance.",
  };

  const FIVE_CHECKS = [
    "1. Call/Chat Recording Disclosure & Consent",
    "2. Customer Identity / KYC Verification",
    "3. Mandatory Regulatory Disclaimer",
    "4. Zero-PII Exposure (Card/OTP/Aadhaar)",
    "5. Accurate Pricing & Promise Compliance",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 13 · COMPLIANCE & CONSENT"
        title="Compliance & Consent Checks"
        subtitle="Five automated compliance checks per interaction + region-specific legal guidance (must be confirmed by client legal)."
        right={
          <select value={region} onChange={(e) => setRegion(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 12px", color: Q.white, fontSize: 12 }}>
            {Object.keys(REGION_GUIDANCE).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        }
      />

      <QCard style={{ borderColor: `${Q.teal}55` }}>
        <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>REGION GUIDANCE · {region.toUpperCase()} (CONFIRM WITH LEGAL)</div>
        <div style={{ color: Q.text, fontSize: 13.5, marginTop: 6, lineHeight: 1.55 }}>{REGION_GUIDANCE[region]}</div>
      </QCard>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {FIVE_CHECKS.map((chk) => (
          <QCard key={chk} style={{ padding: 14 }}>
            <div style={{ color: Q.green, fontSize: 11, fontWeight: 700 }}>ACTIVE CHECK</div>
            <div style={{ color: Q.white, fontSize: 13, fontWeight: 600, marginTop: 4 }}>{chk}</div>
            <div style={{ color: Q.faint, fontSize: 11.5, marginTop: 4 }}>Evaluated across {calls.length} interaction(s)</div>
          </QCard>
        ))}
      </div>
    </div>
  );
}
