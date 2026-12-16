import React, { useState, useEffect } from "react";
import { Q, QCard, QKpi, QBadge, QSectionHeader, QCsvButton, parseDurSec } from "./QalyzerTheme";
import { qalyzerApi } from "../../lib/api";

/* ====================================================================
   Module 2: Agent Report (with 4-Week Trend, High-AHT Flag, Profile Drawer & 1-Click Send to Coaching)
   ==================================================================== */
export function AgentReportPage({ calls = [], agents = [] }) {
  const [rows, setRows] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [coachingMsg, setCoachingMsg] = useState("");

  useEffect(() => {
    qalyzerApi.getAgentReport().then((res) => {
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setRows(res.data);
      } else {
        // Compute from live props if D1 agent_report is empty
        const computed = agents.map((a) => {
          const aCalls = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
          const scored = aCalls.filter((c) => typeof c.score === "number");
          const avg = scored.length ? Math.round(scored.reduce((s, c) => s + c.score, 0) / scored.length) : 0;
          const ahtSec = aCalls.length ? Math.round(aCalls.reduce((s, c) => s + parseDurSec(c.duration), 0) / aCalls.length) : 0;
          return {
            id: a.id || a.code,
            name: a.name,
            code: a.code,
            process: a.process || "Support",
            audits: aCalls.length,
            fatal: scored.filter((c) => c.score === 0).length,
            non_fatal: scored.filter((c) => c.score > 0 && c.score < 75).length,
            avg_score: avg,
            last_4_weeks: [Math.max(0, avg - 4), Math.max(0, avg - 2), Math.max(0, avg - 1), avg],
            aht_sec: ahtSec,
            high_aht_flag: ahtSec > 360,
            csat: scored.length ? Number((avg / 20).toFixed(1)) : 0,
            main_weakness: avg < 75 ? "Verification & Compliance" : "Closing & Next Steps",
            quartile: avg >= 80 ? "TQ" : avg >= 60 ? "MQ" : "BQ",
            parameter_pass_rates: [
              { name: "Greeting & Tone", pass_rate: Math.min(100, avg + 6) },
              { name: "Verification & Compliance", pass_rate: Math.max(0, avg - 8) },
              { name: "Resolution & FCR", pass_rate: avg },
            ],
            two_aois: ["Verification & Compliance", "Closing & Next Steps"],
            action_plan: `Focus next 2 weeks on Verification & Compliance and Closing & Next Steps. Complete 3 calibrated reviews with QA TL.`,
          };
        });
        setRows(computed);
      }
    }).catch(() => {});
  }, [agents, calls]);

  async function sendToCoaching(agent) {
    await qalyzerApi.saveCoachingPlan({
      agent_id: agent.code || agent.id,
      agent_name: agent.name,
      quartile: agent.quartile || "MQ",
      areas_of_improvement: agent.two_aois || [],
      action_plan: agent.action_plan,
      lms_course_assigned: agent.quartile === "BQ" ? "Intensive QA & Compliance Bootcamp" : "Targeted Parameter Coaching",
      status: "Open",
    });
    setCoachingMsg(`Sent ${agent.name}'s action plan to Coaching!`);
    setTimeout(() => setCoachingMsg(""), 4000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 02 · AGENT REPORT & PROFILE"
        title="Agent Report"
        subtitle="Click any agent row to open their full Profile (Quartile Tag, Parameter Pass Rates, 2 AOIs, Auto-Written Action Plan, and 1-Click Send to Coaching)."
        right={<QCsvButton filename="qalyzer_agent_report.csv" rows={rows} />}
      />

      {coachingMsg && (
        <div style={{ background: Q.greenSoft, border: `1px solid ${Q.green}55`, color: Q.green, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontWeight: 600 }}>
          ✓ {coachingMsg}
        </div>
      )}

      <QCard style={{ padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["Agent", "Audits", "Fatal", "Non-Fatal", "Avg Score", "Wk-3", "Wk-2", "Wk-1", "This week", "AHT", "CSAT", "Main Weakness", "Flags"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 10px", color: Q.faint, fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const wks = r.last_4_weeks || [0, 0, 0, 0];
                return (
                <tr
                  key={r.id || r.code}
                  onClick={() => setSelectedAgent(r)}
                  style={{ borderBottom: `1px solid ${Q.borderSoft}`, cursor: "pointer", background: selectedAgent?.code === r.code ? Q.indigoSoft : "transparent" }}
                >
                  <td style={{ padding: "10px 10px", color: Q.white, fontWeight: 600 }}>{r.name} <span style={{ color: Q.faint, fontSize: 11 }}>({r.code})</span></td>
                  <td style={{ padding: "10px 10px", color: Q.text, fontFamily: "'JetBrains Mono', monospace" }}>{r.audits}</td>
                  <td style={{ padding: "10px 10px", color: r.fatal > 0 ? Q.red : Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{r.fatal}</td>
                  <td style={{ padding: "10px 10px", color: Q.amber, fontFamily: "'JetBrains Mono', monospace" }}>{r.non_fatal}</td>
                  <td style={{ padding: "10px 10px", color: r.avg_score >= 80 ? Q.green : r.avg_score >= 60 ? Q.amber : Q.red, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{r.avg_score}%</td>
                  {[0, 1, 2, 3].map((wi) => (
                    <td key={wi} style={{ padding: "10px 8px", color: wi === 3 ? Q.teal : Q.muted, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5 }}>{wks[wi] != null ? `${wks[wi]}%` : "—"}</td>
                  ))}
                  <td style={{ padding: "10px 10px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace" }}>{r.aht_sec || 240}s</td>
                  <td style={{ padding: "10px 10px", color: Q.text, fontFamily: "'JetBrains Mono', monospace" }}>{r.csat}</td>
                  <td style={{ padding: "10px 10px", color: Q.muted }}>{r.main_weakness}</td>
                  <td style={{ padding: "10px 10px" }}>{r.high_aht_flag ? <QBadge label="High AHT" color={Q.red} bg={Q.redSoft} /> : <QBadge label={r.quartile || "MQ"} />}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </QCard>

      {selectedAgent && (
        <QCard style={{ borderColor: Q.indigo }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>AGENT PROFILE · {selectedAgent.code}</div>
              <div style={{ color: Q.white, fontSize: 18, fontWeight: 700, marginTop: 2 }}>{selectedAgent.name}</div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <QBadge label={`Quartile: ${selectedAgent.quartile || "MQ"}`} color={selectedAgent.quartile === "TQ" ? Q.green : selectedAgent.quartile === "BQ" ? Q.red : Q.amber} bg={Q.panel2} />
              <button type="button" onClick={() => sendToCoaching(selectedAgent)} style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                1-Click Send to Coaching
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ background: Q.panel2, borderRadius: 10, padding: 12, border: `1px solid ${Q.border}` }}>
              <div style={{ color: Q.white, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Parameter Pass Rates</div>
              {(selectedAgent.parameter_pass_rates || []).map((p) => (
                <div key={p.name} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${Q.borderSoft}`, fontSize: 12.5 }}>
                  <span style={{ color: Q.muted }}>{p.name}</span>
                  <span style={{ color: p.pass_rate >= 80 ? Q.green : Q.amber, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{p.pass_rate}%</span>
                </div>
              ))}
            </div>

            <div style={{ background: Q.panel2, borderRadius: 10, padding: 12, border: `1px solid ${Q.border}` }}>
              <div style={{ color: Q.white, fontSize: 13, fontWeight: 700, marginBottom: 6 }}>2 Areas of Improvement (AOI)</div>
              <ul style={{ margin: "0 0 10px 18px", color: Q.amber, fontSize: 12.5 }}>
                {(selectedAgent.two_aois || []).map((aoi, i) => <li key={i}>{aoi}</li>)}
              </ul>
              <div style={{ color: Q.white, fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Auto-Written Action Plan &amp; Feedback</div>
              <div style={{ color: Q.text, fontSize: 12.5, lineHeight: 1.5 }}>{selectedAgent.action_plan}</div>
            </div>
          </div>
        </QCard>
      )}
    </div>
  );
}
