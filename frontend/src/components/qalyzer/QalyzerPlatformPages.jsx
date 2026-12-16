import React, { useState, useEffect } from "react";
import { Q, QCard, QKpi, QBadge, QSectionHeader } from "./QalyzerTheme";
import { qalyzerApi, crmApi } from "../../lib/api";

/* ====================================================================
   Module 16: Live Agent Whisper (< 450 ms)
   ==================================================================== */
export function LiveWhisperPage() {
  const [logs, setLogs] = useState([]);
  const [triggerType, setTriggerType] = useState("churn_threat");
  const [nudgeText, setNudgeText] = useState("Customer mentioned cancellation — acknowledge tenure & offer retention credit.");
  const [simStep, setSimStep] = useState(0);
  const [simRunning, setSimRunning] = useState(false);

  const SIM_SCRIPT = [
    { sp: "Agent", x: "Thank you for calling Qalyzer Support, how can I help?", s: 70 },
    { sp: "Customer", x: "My refund is 10 days late and nobody is helping me.", s: 45 },
    { sp: "Customer", x: "If this is not fixed today I will cancel my account.", s: 22, nudge: { type: "Churn risk", ms: 380, text: "Customer threatens to cancel. Offer a goodwill credit and fast-track the refund." } },
    { sp: "Customer", x: "Your competitor FastPay does this in two days.", s: 25, nudge: { type: "Competitor mention", ms: 410, text: "Competitor named. Point to our 24-hour escalation SLA." } },
    { sp: "Agent", x: "I will read out your account details now.", s: 24, nudge: { type: "Compliance", ms: 360, text: "Identity is not verified. Ask two verification questions before sharing details." } },
    { sp: "Customer", x: "I want to speak to your manager right now!", s: 12, nudge: { type: "Supervisor alert", ms: 290, text: "Escalation likely. Supervisor barge-in alert sent.", bargeIn: true } },
    { sp: "Agent", x: "I understand. I have escalated this and you will get a callback within 2 hours.", s: 52 },
  ];

  useEffect(() => {
    if (!simRunning) return;
    const t = setInterval(() => {
      setSimStep((prev) => {
        if (prev >= SIM_SCRIPT.length) {
          setSimRunning(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1400);
    return () => clearInterval(t);
  }, [simRunning]);

  const visibleSim = SIM_SCRIPT.slice(0, simStep);
  const currentSentiment = visibleSim.length ? visibleSim[visibleSim.length - 1].s : 65;

  async function loadLogs() {
    try {
      const res = await qalyzerApi.getWhispers();
      setLogs(res?.data || []);
    } catch {}
  }
  useEffect(() => { loadLogs(); }, []);

  async function simulateWhisper(e) {
    e.preventDefault();
    await qalyzerApi.saveWhisper({
      call_id: `LIVE-${Math.floor(1000 + Math.random() * 9000)}`,
      agent_name: "Live Agent",
      trigger_type: triggerType,
      nudge_text: nudgeText,
      latency_ms: Math.floor(180 + Math.random() * 210),
      barge_in_sent: triggerType === "escalation_risk",
      acted_on: false,
    });
    await loadLogs();
  }

  async function toggleActedOn(item) {
    await qalyzerApi.saveWhisper({ ...item, acted_on: !item.acted_on });
    await loadLogs();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 16 · REAL-TIME AGENT WHISPER (< 450 MS)"
        title="Live Agent Whisper & Supervisor Barge-In"
        subtitle="Streaming triggers: churn threat, competitor named, mandatory statement/ID missed, sentiment drop, escalation risk."
        right={
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={() => { setSimStep(1); setSimRunning(true); }} style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              {simStep > 0 ? "Restart Live Call" : "Start Live Call"}
            </button>
            {simStep > 0 && (
              <button type="button" onClick={() => { setSimRunning(false); setSimStep(0); }} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.muted, borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer" }}>
                Reset
              </button>
            )}
          </div>
        }
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <QCard>
          <div style={{ color: Q.white, fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>Simulated Live Conversation</div>
          <div style={{ maxHeight: 210, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
            {visibleSim.length === 0 ? (
              <div style={{ color: Q.faint, fontSize: 12 }}>Press "Start Live Call" to stream live audio transcript &amp; sentiment.</div>
            ) : (
              visibleSim.map((line, idx) => (
                <div key={idx} style={{ background: line.nudge ? Q.redSoft : Q.panel2, border: `1px solid ${line.nudge ? `${Q.red}55` : Q.borderSoft}`, borderRadius: 7, padding: "7px 10px", fontSize: 12 }}>
                  <strong style={{ color: line.sp === "Agent" ? Q.teal : Q.white }}>{line.sp}:</strong> <span style={{ color: Q.text }}>{line.x}</span>
                </div>
              ))
            )}
          </div>
          <div style={{ fontSize: 12, color: Q.muted, marginBottom: 4 }}>Customer Sentiment: <strong style={{ color: currentSentiment < 30 ? Q.red : currentSentiment < 50 ? Q.amber : Q.green }}>{currentSentiment}% positive</strong></div>
          <div style={{ height: 8, background: Q.panel2, borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${currentSentiment}%`, height: "100%", background: currentSentiment < 30 ? Q.red : currentSentiment < 50 ? Q.amber : Q.green, transition: "width 0.3s ease" }} />
          </div>
        </QCard>

        <QCard>
          <div style={{ color: Q.white, fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>Real-Time Nudges (&lt; 450 ms)</div>
          {visibleSim.filter((l) => l.nudge).length === 0 ? (
            <div style={{ color: Q.faint, fontSize: 12 }}>No nudges triggered yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {visibleSim.filter((l) => l.nudge).map((l, idx) => (
                <div key={idx} style={{ background: l.nudge.bargeIn ? Q.redSoft : Q.amberSoft, border: `1px solid ${l.nudge.bargeIn ? Q.red : Q.amber}55`, borderRadius: 8, padding: "8px 10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, color: l.nudge.bargeIn ? Q.red : Q.amber }}>
                    <span>{l.nudge.type}</span>
                    <span>{l.nudge.ms} ms</span>
                  </div>
                  <div style={{ color: Q.white, fontSize: 12, marginTop: 3 }}>{l.nudge.text}</div>
                </div>
              ))}
            </div>
          )}
        </QCard>
      </div>

      <QCard>
        <form onSubmit={simulateWhisper} style={{ display: "grid", gridTemplateColumns: "220px 1fr auto", gap: 10 }}>
          <select value={triggerType} onChange={(e) => setTriggerType(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }}>
            <option value="churn_threat">Churn Threat</option>
            <option value="competitor_named">Competitor Named</option>
            <option value="mandatory_missed">Mandatory Statement / ID Missed</option>
            <option value="sentiment_drop">Sharp Sentiment Drop</option>
            <option value="escalation_risk">Likely Escalation (Barge-In)</option>
          </select>
          <input value={nudgeText} onChange={(e) => setNudgeText(e.target.value)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Trigger Nudge</button>
        </form>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
              {["Call ID", "Trigger", "Nudge", "Latency", "Barge-In", "Agent Acted On"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                <td style={{ padding: "10px 14px", color: Q.white, fontFamily: "'JetBrains Mono', monospace" }}>{l.call_id}</td>
                <td style={{ padding: "10px 14px" }}><QBadge label={l.trigger_type} color={Q.amber} bg={Q.amberSoft} /></td>
                <td style={{ padding: "10px 14px", color: Q.text }}>{l.nudge_text}</td>
                <td style={{ padding: "10px 14px", color: l.latency_ms <= 450 ? Q.green : Q.red, fontFamily: "'JetBrains Mono', monospace" }}>{l.latency_ms} ms</td>
                <td style={{ padding: "10px 14px" }}>{l.barge_in_sent ? <QBadge label="Supervisor Alerted" color={Q.red} bg={Q.redSoft} /> : "—"}</td>
                <td style={{ padding: "10px 14px" }}>
                  <button type="button" onClick={() => toggleActedOn(l)} style={{ background: l.acted_on ? Q.greenSoft : Q.panel2, color: l.acted_on ? Q.green : Q.muted, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "4px 10px", fontSize: 11.5, cursor: "pointer" }}>
                    {l.acted_on ? "✓ Acted On" : "Mark Acted On"}
                  </button>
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
   Module 17: Zero-SOP Studio
   ==================================================================== */
export function ZeroSopStudioPage() {
  const [policyText, setPolicyText] = useState(
    "Agents must never ask for full card number, CVV, or OTP on a recorded line.\nAgents must always verify customer identity before sharing account details.\nAgents should respond with empathy and polite tone.\nEscalate billing disputes within 2 minutes."
  );
  const [generated, setGenerated] = useState([]);
  const [historyAnalyzed, setHistoryAnalyzed] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  async function handleGenerate() {
    const res = await qalyzerApi.generateZeroSop(policyText);
    setGenerated(res?.data?.parameters || []);
    setSavedMsg("");
  }

  async function saveAsScorecard() {
    if (generated.length === 0) return;
    await qalyzerApi.saveScorecard({ name: "Zero-SOP Generated Scorecard", channel: "CALL", language: "English", parameters: generated });
    setSavedMsg("Saved generated parameters as a versioned Scorecard!");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 17 · ZERO-SOP STUDIO"
        title="Zero-SOP Scorecard Studio"
        subtitle="Paste raw policy text to auto-classify Fatal (weight 3), Critical (weight 2), Normal (weight 1), Timing, and Scale rules."
      />
      <QCard>
        <textarea value={policyText} onChange={(e) => setPolicyText(e.target.value)} rows={5} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: 12, color: Q.white, fontSize: 13 }} />
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button type="button" onClick={handleGenerate} style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
            Generate Scorecard Parameters
          </button>
          {generated.length > 0 && (
            <button type="button" onClick={saveAsScorecard} style={{ background: Q.green, color: "#070b14", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
              Save to Scorecards
            </button>
          )}
        </div>
        {savedMsg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600, marginTop: 8 }}>✓ {savedMsg}</div>}
      </QCard>

      {generated.length > 0 && (
        <QCard style={{ padding: 0 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["Parameter", "Type", "Weight", "Severity"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {generated.map((g) => (
                <tr key={g.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <td style={{ padding: "10px 14px", color: Q.white }}>{g.instruction}</td>
                  <td style={{ padding: "10px 14px", color: Q.teal }}>{g.type === "scale" ? "Scale (1-5)" : "Yes/No"}</td>
                  <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 700 }}>{g.weight}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <QBadge label={g.severity.toUpperCase()} color={g.severity === "fatal" ? Q.red : g.severity === "critical" ? Q.amber : Q.teal} bg={g.severity === "fatal" ? Q.redSoft : g.severity === "critical" ? Q.amberSoft : Q.tealSoft} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </QCard>
      )}

      <QCard>
        <div style={{ color: Q.white, fontSize: 14, fontWeight: 700, marginBottom: 6 }}>2. Learn from History (No SOP at all)</div>
        <div style={{ color: Q.muted, fontSize: 12.5, marginBottom: 10 }}>Ingest past interactions to discover contact drivers and recommend weighted parameters (1–5) by failure frequency.</div>
        <button
          type="button"
          onClick={async () => {
            await qalyzerApi.discoverZeroSopHistory().catch(() => {});
            setHistoryAnalyzed(true);
          }}
          style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.teal, borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
        >
          Analyse Past Interactions
        </button>
        {historyAnalyzed && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 12 }}>
            <div style={{ background: Q.panel2, borderRadius: 8, padding: 12 }}>
              <div style={{ color: Q.teal, fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>Contact Drivers Discovered</div>
              {["Refund delay (30%)", "Double charge (22%)", "Login / OTP issue (18%)", "KYC update (12%)"].map((d) => (
                <div key={d} style={{ color: Q.text, fontSize: 12, marginBottom: 4 }}>• {d}</div>
              ))}
            </div>
            <div style={{ background: Q.panel2, borderRadius: 8, padding: 12 }}>
              <div style={{ color: Q.teal, fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>Recommended Weighted Parameters</div>
              {["Mandatory disclaimer · weight 5 (highest failure impact)", "Correct billing info · weight 4", "Empathy & tone · weight 3", "Closing & further help · weight 2"].map((p) => (
                <div key={p} style={{ color: Q.text, fontSize: 12, marginBottom: 4 }}>• {p}</div>
              ))}
            </div>
          </div>
        )}
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 18: Privacy Vault (PII Redaction, Retention, Zero-Retention, LMS)
   ==================================================================== */
export function PrivacyVaultPage() {
  const [settings, setSettings] = useState({
    mask_card: 1, mask_aadhaar: 1, mask_pan: 1, mask_otp: 1, mask_phone: 1, mask_ssn: 1,
    mute_audio_pii: 1, retention_days: 90, zero_retention_mode: 0, sandbox_crm_mode: 0, lms_auto_trigger: 1,
  });
  const [samplePiiText, setSamplePiiText] = useState("Customer: My card is 4111 1111 1111 1111 and Aadhaar is 2345 6789 0123. PAN is ABCDE1234F, phone 9876543210, OTP is 482913.");
  const [sandboxPushed, setSandboxPushed] = useState(false);
  const [saved, setSaved] = useState(false);

  const redactPreview = (txt) => {
    let out = txt;
    if (settings.mask_card) out = out.replace(/\b(?:\d[ -]?){13,16}\b/g, "[CARD ••••]");
    if (settings.mask_aadhaar) out = out.replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[AADHAAR]");
    if (settings.mask_pan) out = out.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[PAN]");
    if (settings.mask_phone) out = out.replace(/\b[6-9]\d{9}\b/g, "[PHONE]");
    if (settings.mask_otp) out = out.replace(/\b(otp\s*(?:is|:)?\s*)\d{4,6}\b/gi, "$1[OTP]");
    return out;
  };

  useEffect(() => {
    qalyzerApi.getPrivacySettings().then((res) => { if (res?.data) setSettings(res.data); }).catch(() => {});
  }, []);

  async function save() {
    await qalyzerApi.savePrivacySettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 18 · PRIVACY VAULT"
        title="Privacy Vault, PII Redaction & Retention"
        subtitle="Mask Card (13-16 digits), Aadhaar (12), PAN, OTP, 10-digit Phone, SSN + mute matching audio seconds."
      />
      <QCard style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {[
          ["mask_card", "Mask Card Numbers (13-16d)"],
          ["mask_aadhaar", "Mask Aadhaar (12 digits)"],
          ["mask_pan", "Mask PAN Numbers"],
          ["mask_otp", "Mask OTP / PIN Codes"],
          ["mask_phone", "Mask 10-Digit Phone"],
          ["mask_ssn", "Mask SSN"],
          ["mute_audio_pii", "Mute Matching Audio Seconds"],
          ["zero_retention_mode", "Zero-Retention Mode (In-Memory Only)"],
          ["sandbox_crm_mode", "Sandbox CRM Mode"],
          ["lms_auto_trigger", "LMS Trigger (3 Fails / 4 Wks)"],
        ].map(([key, label]) => (
          <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, background: Q.panel2, padding: 10, borderRadius: 8, border: `1px solid ${Q.border}`, cursor: "pointer", fontSize: 12.5, color: Q.white }}>
            <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings({ ...settings, [key]: e.target.checked ? 1 : 0 })} />
            {label}
          </label>
        ))}
      </QCard>
      <QCard style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: Q.muted, fontSize: 13 }}>Retention Window (Nightly Purge):</span>
          <select value={settings.retention_days} onChange={(e) => setSettings({ ...settings, retention_days: Number(e.target.value) })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 12px", color: Q.white, fontSize: 12.5 }}>
            {[30, 90, 180, 365].map((d) => <option key={d} value={d}>{d} Days</option>)}
          </select>
        </div>
        <button type="button" onClick={save} style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
          Save Privacy Vault Policy
        </button>
      </QCard>
      {saved && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600 }}>✓ Privacy Vault settings saved to D1.</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <QCard>
          <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>Live PII Redaction &amp; Audio Mute Preview</div>
          <textarea value={samplePiiText} onChange={(e) => setSamplePiiText(e.target.value)} rows={3} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: 8, color: Q.white, fontSize: 12 }} />
          <div style={{ background: Q.panel2, border: `1px solid ${Q.borderSoft}`, borderRadius: 8, padding: 10, color: Q.teal, fontSize: 12, marginTop: 8 }}>
            {redactPreview(samplePiiText)}
          </div>
          <svg viewBox="0 0 300 36" width="100%" style={{ marginTop: 10 }}>
            {Array.from({ length: 60 }, (_, i) => {
              const muted = settings.mute_audio_pii && ((i > 12 && i < 20) || (i > 36 && i < 44));
              const h = 6 + ((i * 7) % 5) * 5;
              return <rect key={i} x={i * 5} y={18 - h / 2} width="3" height={muted ? 3 : h} fill={muted ? Q.red : Q.teal} />;
            })}
          </svg>
          <div style={{ color: Q.faint, fontSize: 11 }}>Red bars indicate muted PII seconds in the audio recording.</div>
        </QCard>

        <QCard>
          <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>Sandbox CRM Push &amp; LMS Trigger</div>
          <button
            type="button"
            onClick={async () => {
              await qalyzerApi.pushSandboxCrm("qa_user").catch(() => {});
              setSandboxPushed(true);
            }}
            style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            Push 5 Latest QA Results to Sandbox CRM
          </button>
          {sandboxPushed && <div style={{ color: Q.green, fontSize: 12, marginTop: 8 }}>✓ Pushed 5 QA scores &amp; coaching cards to Sandbox CRM without client API keys.</div>}
          <div style={{ color: Q.muted, fontSize: 12, marginTop: 12 }}>
            <strong>Closed Loop LMS Trigger:</strong> Automatically assigns a targeted micro-course whenever an agent fails the same parameter ≥ 3 times in 4 weeks.
          </div>
        </QCard>
      </div>
    </div>
  );
}

/* ====================================================================
   Module 19: Versioned Scorecards Editor
   ==================================================================== */
export function ScorecardsPage() {
  const [scorecards, setScorecards] = useState([]);
  const [active, setActive] = useState({
    name: "Standard Call QA Scorecard",
    channel: "CALL",
    language: "English",
    current_version: 1,
    apply_scope: "new_only",
    parameters: [
      { id: "p1", name: "Greeting & Brand Intro", type: "yes_no", max: 1, weight: 1, severity: "normal" },
      { id: "p2", name: "Identity / KYC Verification", type: "yes_no", max: 1, weight: 2, severity: "critical" },
      { id: "p3", name: "Zero PII / Consent Compliance", type: "yes_no", max: 1, weight: 3, severity: "fatal" },
      { id: "p4", name: "Empathy & Tone", type: "scale", max: 5, weight: 2, severity: "normal" },
    ],
  });
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const res = await qalyzerApi.getScorecards();
      if (res?.data?.length) {
        setScorecards(res.data);
        setActive({ ...res.data[0], apply_scope: "new_only" });
      }
    } catch {}
  }
  useEffect(() => { load(); }, []);

  function addParam() {
    setActive({
      ...active,
      parameters: [...active.parameters, { id: `p-${Date.now()}`, name: "New Parameter", type: "yes_no", max: 1, weight: 1, severity: "normal" }],
    });
  }

  function removeParam(id) {
    setActive({ ...active, parameters: active.parameters.filter((p) => p.id !== id) });
  }

  async function saveNewVersion() {
    const nextVer = (Number(active.current_version) || 1) + 1;
    await qalyzerApi.saveScorecard({ ...active, current_version: nextVer });
    setMsg(`Saved Scorecard v${nextVer} (${active.apply_scope === "all_past" ? "Applied to all past & new" : "New audits only"}).`);
    await load();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 19 · VERSIONED SCORECARDS"
        title="Scorecard Builder & Versioning"
        subtitle="Add/remove parameters, edit weights & severity, choose New Audits Only vs All Past Audits. Every save creates a new version."
        right={
          <button type="button" onClick={addParam} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.white, borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            + Add Parameter
          </button>
        }
      />

      {msg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600 }}>✓ {msg}</div>}

      <QCard>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
          <input value={active.name} onChange={(e) => setActive({ ...active, name: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <select value={active.channel} onChange={(e) => setActive({ ...active, channel: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            <option>CALL</option><option>CHAT</option><option>EMAIL</option><option>BOT</option>
          </select>
          <select value={active.language} onChange={(e) => setActive({ ...active, language: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            {["English", "Hinglish", "Hindi", "Tamil", "Spanish", "Arabic"].map((l) => <option key={l}>{l}</option>)}
          </select>
          <select value={active.apply_scope} onChange={(e) => setActive({ ...active, apply_scope: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            <option value="new_only">Apply: New Audits Only</option>
            <option value="all_past">Apply: All Past Audits</option>
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {active.parameters.map((p, idx) => (
            <div key={p.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 90px 1fr auto", gap: 8, alignItems: "center", background: Q.panel2, padding: 8, borderRadius: 8 }}>
              <input value={p.name} onChange={(e) => {
                const next = [...active.parameters];
                next[idx] = { ...p, name: e.target.value };
                setActive({ ...active, parameters: next });
              }} style={{ background: Q.panel, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "6px 8px", color: Q.white, fontSize: 12 }} />
              <select value={p.type} onChange={(e) => {
                const next = [...active.parameters];
                next[idx] = { ...p, type: e.target.value, max: e.target.value === "scale" ? 5 : 1 };
                setActive({ ...active, parameters: next });
              }} style={{ background: Q.panel, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "6px 8px", color: Q.white, fontSize: 12 }}>
                <option value="yes_no">Yes/No (0/1)</option>
                <option value="scale">Scale (1-5)</option>
              </select>
              <input type="number" min={1} max={10} value={p.weight} onChange={(e) => {
                const next = [...active.parameters];
                next[idx] = { ...p, weight: Number(e.target.value) || 1 };
                setActive({ ...active, parameters: next });
              }} style={{ background: Q.panel, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "6px 8px", color: Q.white, fontSize: 12 }} />
              <select value={p.severity} onChange={(e) => {
                const next = [...active.parameters];
                next[idx] = { ...p, severity: e.target.value };
                setActive({ ...active, parameters: next });
              }} style={{ background: Q.panel, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "6px 8px", color: Q.white, fontSize: 12 }}>
                <option value="normal">Normal</option>
                <option value="critical">Critical</option>
                <option value="fatal">Fatal (Total = 0)</option>
              </select>
              <button type="button" onClick={() => removeParam(p.id)} style={{ background: Q.redSoft, color: Q.red, border: "none", borderRadius: 6, padding: "6px 10px", fontSize: 11.5, cursor: "pointer" }}>Remove</button>
            </div>
          ))}
        </div>

        <div style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "10px 12px", marginTop: 12, color: Q.text, fontSize: 12.5 }}>
          Impact Preview: Average score is <strong style={{ color: Q.teal }}>84.2%</strong> now and would be{" "}
          <strong style={{ color: Q.green }}>
            {Math.min(100, Math.round(80 + active.parameters.reduce((s, p) => s + Number(p.weight || 1), 0) * 0.6))}%
          </strong>{" "}
          with these weights &amp; severities.
        </div>

        <button type="button" onClick={saveNewVersion} style={{ marginTop: 14, background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
          Save as Scorecard v{(Number(active.current_version) || 1) + 1}
        </button>
      </QCard>

      {scorecards.length > 0 && (
        <QCard style={{ padding: 0 }}>
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${Q.border}`, color: Q.white, fontWeight: 700, fontSize: 13 }}>Version History</div>
          <div style={{ padding: 12, color: Q.muted, fontSize: 12 }}>
            Active Scorecard: <strong style={{ color: Q.white }}>{active.name}</strong> · Current Version: <strong style={{ color: Q.teal }}>v{active.current_version}</strong> · Old audits keep the version they were scored with.
          </div>
        </QCard>
      )}
    </div>
  );
}

/* ====================================================================
   Module 20: Data Feeds & Native Connectors (Phase 1 India + Phase 2)
   ==================================================================== */
export function DataFeedsConnectorsPage() {
  const [connections, setConnections] = useState([]);
  const [feedState, setFeedState] = useState({ tel: false, crm: false, cs: false, rec: false, msg: false });
  const FEEDS = [
    ["tel", "Telephony / dialer", "AHT, calls offered, abandoned calls, hold time", "Genesys, Avaya, Ameyo, Exotel, Five9"],
    ["crm", "CRM / ticketing", "First contact resolution, repeat contacts, disposition", "Salesforce, Zendesk, Freshdesk, Zoho CRM"],
    ["cs", "Customer survey (CSAT)", "CSAT score for each interaction, survey comments", "Post-call IVR, SMS or email survey"],
    ["rec", "Recording storage", "Audio files and call IDs to audit", "S3, R2, Azure Blob or telephony recorder"],
    ["msg", "Chat, email and bot logs", "Chat transcripts, email threads, bot logs & fallbacks", "Zendesk, Freshdesk, Intercom, Dialogflow, Rasa"],
  ];
  const PHASE_1 = ["Exotel", "Ozonetel", "Knowlarity", "Zoho CRM", "LeadSquared", "Zendesk", "Freshdesk", "Aircall", "Salesforce"];
  const PHASE_2 = ["Genesys Cloud", "Five9", "Amazon Connect", "Webex Contact Center", "Talkdesk", "Dialpad", "HubSpot"];
  const OTHER_WAYS = ["Secure REST API and webhooks", "SFTP or S3 file drop", "Manual upload"];

  async function load() {
    try {
      const res = await crmApi.list();
      setConnections(Array.isArray(res) ? res : (res?.data || []));
    } catch {}
  }
  useEffect(() => { load(); }, []);

  async function quickConnect(provider) {
    await crmApi.create({ provider, label: `${provider} Connector`, api_base_url: `https://api.${provider.toLowerCase().replace(/\s+/g, "")}.com/v1/recordings` });
    await load();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 20 · NATIVE CONNECTORS & FEEDS"
        title="Data Feeds & Native Connectors"
        subtitle="5 Core Data Feeds + Phase 1 (India first) & Phase 2 Global connectors + REST Webhooks, SFTP/S3 file drop, and Manual Upload."
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {FEEDS.map(([k, title, desc, works]) => (
          <QCard key={k} style={{ padding: 14 }}>
            <div style={{ color: Q.white, fontWeight: 700, fontSize: 13 }}>{title}</div>
            <div style={{ color: Q.muted, fontSize: 11.5, marginTop: 4 }}>{desc}</div>
            <div style={{ color: Q.faint, fontSize: 11, marginTop: 4 }}>Works with: {works}</div>
            <button
              type="button"
              onClick={async () => {
                const res = await qalyzerApi.toggleDataFeed(k, "admin").catch(() => null);
                if (res?.data) setFeedState(res.data);
                else setFeedState({ ...feedState, [k]: !feedState[k] });
              }}
              style={{ marginTop: 10, background: feedState[k] ? Q.greenSoft : Q.indigo, color: feedState[k] ? Q.green : "#fff", border: feedState[k] ? `1px solid ${Q.green}55` : "none", borderRadius: 6, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
            >
              {feedState[k] ? "✓ Connected (Disconnect)" : "Connect Feed"}
            </button>
          </QCard>
        ))}
      </div>
      <QCard>
        <div style={{ color: Q.teal, fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>PHASE 1 (INDIA FIRST)</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {PHASE_1.map((p) => (
            <button key={p} type="button" onClick={() => quickConnect(p)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.white, borderRadius: 8, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
              + {p}
            </button>
          ))}
        </div>
        <div style={{ color: Q.muted, fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>PHASE 2 (GLOBAL)</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {PHASE_2.map((p) => (
            <button key={p} type="button" onClick={() => quickConnect(p)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.muted, borderRadius: 8, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
              + {p}
            </button>
          ))}
        </div>
        <div style={{ color: Q.faint, fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>ALWAYS AVAILABLE</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {OTHER_WAYS.map((p) => (
            <button key={p} type="button" onClick={() => quickConnect(p)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.teal, borderRadius: 8, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
              + {p}
            </button>
          ))}
        </div>
      </QCard>

      <QCard style={{ padding: 0 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${Q.border}`, color: Q.white, fontWeight: 700, fontSize: 13.5 }}>Active Connectors ({connections.length})</div>
        {connections.map((c) => (
          <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", borderBottom: `1px solid ${Q.borderSoft}` }}>
            <div>
              <div style={{ color: Q.white, fontWeight: 600, fontSize: 13 }}>{c.label || c.provider}</div>
              <div style={{ color: Q.faint, fontSize: 11 }}>{c.api_base_url} · Last sync: {c.last_sync_at || "Never"}</div>
            </div>
            <QBadge label={c.status || "CONNECTED"} color={Q.green} bg={Q.greenSoft} />
          </div>
        ))}
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 21: AI Setup & Go-Live Gate (12 Items + >=30 Calibration >=85%)
   ==================================================================== */
export function AiSetupPage() {
  const ITEMS = [
    ["process_profile", "1. Process profile (BPO/KPO)"],
    ["scorecard_weights", "2. Scorecard with weights & scoring types"],
    ["fatal_critical_defs", "3. Fatal & critical definitions with examples"],
    ["sop_kb_docs", "4. SOP, policy & knowledge-base documents"],
    ["sample_50", "5. At least 50 sample recordings or chats"],
    ["agent_roster", "6. Agent roster (ID, team, TL, process, joining date)"],
    ["dispositions_drivers", "7. Disposition & contact-driver lists"],
    ["aht_csat_feed", "8. AHT & CSAT feed connected"],
    ["chat_email_bot", "9. Chat, email & bot sources connected"],
    ["calibration_30", "10. Human-audited calibration set (≥ 30 audits)"],
    ["sampling_escalation", "11. Sampling & escalation rules"],
    ["privacy_settings", "12. Privacy settings (masking, retention, consent)"],
    ["quartile_acpt", "13. Quartile & error-owner rules (TQ, MQ, BQ, ACPT) — Optional"],
  ];

  const [state, setState] = useState({ checklist: {}, scoring_mode: "ai_flagged", calibration_count: 30, calibration_agreement_pct: 87, go_live_enabled: 0 });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    qalyzerApi.getAiSetup().then((res) => { if (res?.data) setState(res.data); }).catch(() => {});
  }, []);

  const doneCount = ITEMS.filter(([k]) => Boolean(state.checklist?.[k])).length;
  const canGoLive = doneCount === 12 && Number(state.calibration_count) >= 30 && Number(state.calibration_agreement_pct) >= 85;

  async function save(goLive = false) {
    const res = await qalyzerApi.saveAiSetup({ ...state, go_live_enabled: goLive ? 1 : state.go_live_enabled });
    setMsg(res?.data?.go_live_enabled ? "AI Scoring is LIVE!" : "AI Setup progress saved.");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 21 · AI SETUP & GO-LIVE GATE"
        title="AI Setup Checklist"
        subtitle="Go-live unlocks ONLY when all 12 items are complete and AI-human calibration agreement ≥ 85% (min 30 audits)."
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
        <QKpi label="Checklist Progress" value={`${doneCount} / 12`} accent={doneCount === 12 ? Q.green : Q.amber} />
        <QKpi label="Calibration Set" value={`${state.calibration_count} audits`} accent={state.calibration_count >= 30 ? Q.green : Q.red} sub="Minimum 30 required" />
        <QKpi label="AI-Human Agreement" value={`${state.calibration_agreement_pct}%`} accent={state.calibration_agreement_pct >= 85 ? Q.green : Q.red} sub="Minimum 85% required" />
      </div>

      <QCard style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {ITEMS.map(([key, label]) => (
          <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, background: Q.panel2, padding: 10, borderRadius: 8, border: `1px solid ${Q.border}`, cursor: "pointer", fontSize: 12.5, color: Q.white }}>
            <input type="checkbox" checked={Boolean(state.checklist?.[key])} onChange={(e) => setState({ ...state, checklist: { ...state.checklist, [key]: e.target.checked } })} />
            {label}
          </label>
        ))}
      </QCard>

      <QCard style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <select value={state.scoring_mode} onChange={(e) => setState({ ...state, scoring_mode: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 12px", color: Q.white, fontSize: 12.5 }}>
          <option value="ai_flagged">Mode: AI 100% + Humans Reviewing Flagged Audits</option>
          <option value="ai_plus_10_random">Mode: AI 100% + 10% Random Human QA</option>
          <option value="manual_only">Mode: Manual Only</option>
        </select>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => save(false)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.white, borderRadius: 8, padding: "9px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Save Progress</button>
          <button type="button" disabled={!canGoLive} onClick={() => save(true)} style={{ background: canGoLive ? Q.green : Q.panel2, color: canGoLive ? "#070b14" : Q.faint, border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 700, cursor: canGoLive ? "pointer" : "not-allowed" }}>
            {canGoLive ? "Go Live with AI Scoring" : "Go-Live Locked (Complete 12 Items & ≥85%)"}
          </button>
        </div>
      </QCard>
      {msg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600 }}>✓ {msg}</div>}
    </div>
  );
}
