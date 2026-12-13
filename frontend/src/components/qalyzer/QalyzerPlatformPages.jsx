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
      />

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
  const [saved, setSaved] = useState(false);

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

        <button type="button" onClick={saveNewVersion} style={{ marginTop: 14, background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
          Save as Scorecard v{(Number(active.current_version) || 1) + 1}
        </button>
      </QCard>
    </div>
  );
}

/* ====================================================================
   Module 20: Data Feeds & Native Connectors (Phase 1 India + Phase 2)
   ==================================================================== */
export function DataFeedsConnectorsPage() {
  const [connections, setConnections] = useState([]);
  const PHASE_1 = ["Exotel", "Ozonetel", "Knowlarity", "Zoho CRM", "LeadSquared", "Zendesk", "Freshdesk", "Aircall", "Salesforce"];
  const PHASE_2 = ["Genesys Cloud", "Five9", "Amazon Connect", "Webex Contact Center", "Talkdesk", "Dialpad", "HubSpot"];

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
        subtitle="Phase 1 (India first) & Phase 2 Global connectors + REST Webhooks, SFTP/S3 file drop, and Manual Upload."
      />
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
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {PHASE_2.map((p) => (
            <button key={p} type="button" onClick={() => quickConnect(p)} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, color: Q.muted, borderRadius: 8, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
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
