import React, { useState, useEffect } from "react";
import { Key, RefreshCcw, Trash2, CheckCircle2, Eye, EyeOff, Plus, Zap } from "lucide-react";
import { Q, QCard, QKpi, QBadge, QSectionHeader } from "./QalyzerTheme";
import { crmApi } from "../../lib/api";

const CRM_CATALOG = [
  { provider: "SR Knowlarity", category: "India Telephony", url: "https://kpi.knowlarity.com/Basic/v1/account/calllog", hint: "X-API-Key + SR Channel / Account ID" },
  { provider: "Salesforce", category: "Enterprise CRM", url: "https://login.salesforce.com/services/data/v59.0/query", hint: "Connected App OAuth Bearer Token + Instance URL" },
  { provider: "Zapier", category: "Automation / Webhooks", url: "https://hooks.zapier.com/hooks/catch/", hint: "Zapier Catch Hook URL + API Key" },
  { provider: "Zoho CRM", category: "CRM & Helpdesk", url: "https://www.zohoapis.com/crm/v5/Calls", hint: "Zoho OAuth / Zoho-oauthtoken + Org ID" },
  { provider: "Exotel", category: "India Telephony", url: "https://api.exotel.com/v1/Accounts/", hint: "Exotel API Key + API Token + SID" },
  { provider: "Ozonetel", category: "India Telephony", url: "https://in1-ccaas-api.ozonetel.com/ca/v1/calls", hint: "Ozonetel API Key + Username" },
  { provider: "Genesys Cloud", category: "Contact Centre", url: "https://api.mypurecloud.com/api/v2/conversations/calls", hint: "Client Credentials Token + Region" },
  { provider: "Five9", category: "Contact Centre", url: "https://api.five9.com/wsadmin/v12/recordings", hint: "Five9 API Token + Domain ID" },
  { provider: "Amazon Connect", category: "Contact Centre", url: "https://connect.ap-south-1.amazonaws.com/recordings", hint: "IAM Access Key + Instance ARN" },
  { provider: "Zendesk", category: "CRM & Helpdesk", url: "https://api.zendesk.com/api/v2/tickets", hint: "Zendesk API Token + Subdomain" },
  { provider: "Freshdesk", category: "CRM & Helpdesk", url: "https://api.freshdesk.com/api/v2/tickets", hint: "Freshdesk API Key" },
  { provider: "HubSpot", category: "CRM & Helpdesk", url: "https://api.hubapi.com/crm/v3/objects/calls", hint: "HubSpot Private App Access Token" },
  { provider: "LeadSquared", category: "CRM & Helpdesk", url: "https://api-in21.leadsquared.com/v2/Activity.svc/Retrieve", hint: "AccessKey + SecretKey" },
  { provider: "Aircall", category: "Contact Centre", url: "https://api.aircall.io/v1/calls", hint: "Aircall API ID + API Token" },
  { provider: "Talkdesk", category: "Contact Centre", url: "https://api.talkdeskapp.com/calls", hint: "Talkdesk OAuth Token" },
  { provider: "Dialpad", category: "Contact Centre", url: "https://dialpad.com/api/v2/call", hint: "Dialpad API Key" },
  { provider: "Webex Contact Center", category: "Contact Centre", url: "https://api.wxcc-us1.cisco.com/v1/captures", hint: "Webex Bearer Token" },
  { provider: "Custom CRM / REST API", category: "Custom", url: "", hint: "Any REST JSON / Audio Recording API" },
];

export function CrmIntegrationsSetupPage({ onSyncComplete }) {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingId, setSyncingId] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [form, setForm] = useState({
    provider: "SR Knowlarity",
    label: "",
    api_base_url: "https://kpi.knowlarity.com/Basic/v1/account/calllog",
    api_key: "",
    account_id: "",
    webhook_secret: "",
    cap_transcribe: true,
    cap_audit: true,
    cap_analyze: true,
    cap_generate: true,
  });

  async function loadConnections() {
    setLoading(true);
    try {
      const res = await crmApi.list();
      setConnections(Array.isArray(res) ? res : (res?.data || []));
    } catch {
      setConnections([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadConnections(); }, []);

  function selectCatalogProvider(item) {
    setForm((prev) => ({
      ...prev,
      provider: item.provider,
      api_base_url: item.url || prev.api_base_url,
      label: prev.label || `${item.provider} Production`,
    }));
    setMsg("");
    setErr("");
  }

  async function handleConnect(e) {
    e.preventDefault();
    if (!form.api_base_url.trim()) {
      setErr("Please enter the CRM API Base URL or Webhook endpoint.");
      return;
    }
    if (!form.api_key.trim()) {
      setErr("Please enter the CRM API Key / Access Token.");
      return;
    }
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const caps = [
        form.cap_transcribe && "Transcribe",
        form.cap_audit && "Audit",
        form.cap_analyze && "Analyze/Study",
        form.cap_generate && "Generate",
      ].filter(Boolean).join(", ");

      await crmApi.create({
        provider: form.provider,
        label: form.label.trim() || `${form.provider} (${caps})`,
        api_base_url: form.api_base_url.trim(),
        api_key: form.api_key.trim(),
        account_id: form.account_id.trim(),
        webhook_secret: form.webhook_secret.trim(),
      });
      setMsg(`Connected ${form.provider} API key! Ready for Transcription, Auditing, Analysis, Studying & Generation.`);
      setForm((prev) => ({ ...prev, label: "", api_key: "", account_id: "", webhook_secret: "" }));
      await loadConnections();
    } catch (e2) {
      setErr(e2.message || "Failed to save CRM API connection.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSyncNow(conn) {
    setSyncingId(conn.id);
    setErr("");
    setMsg("");
    try {
      const res = await crmApi.sync(conn.id);
      const count = res?.synced ?? res?.data?.synced ?? 1;
      setMsg(`Synced, transcribed & AI-audited ${count} interaction(s) from ${conn.label || conn.provider}.`);
      await loadConnections();
      if (onSyncComplete) onSyncComplete();
    } catch (e2) {
      setErr(e2.message || "CRM sync failed.");
    } finally {
      setSyncingId("");
    }
  }

  async function handleDelete(id) {
    try {
      await crmApi.remove(id);
      await loadConnections();
    } catch {}
  }

  const activeCatalog = CRM_CATALOG.find((c) => c.provider === form.provider);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="CRM & TELEPHONY API INTEGRATIONS"
        title="CRM Setup & API Key Connector"
        subtitle="Connect SR Knowlarity, Salesforce, Zapier, Zoho, Exotel, Ozonetel, HubSpot, and any CRM using its API key for transcription, auditing, analysis, studying, and report/scorecard generation."
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
        <QKpi label="Connected CRMs" value={connections.length} accent={Q.teal} sub="Active API key integrations" />
        <QKpi label="Supported Platforms" value={CRM_CATALOG.length} accent={Q.indigo} sub="Telephony, CRM & Zapier" />
        <QKpi label="Pipeline Modes" value="4 Active" accent={Q.green} sub="Transcribe · Audit · Study · Generate" />
      </div>

      {/* Quick-Select Provider Grid */}
      <QCard>
        <div style={{ color: Q.white, fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
          1. Select CRM / Telephony Provider
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: 8 }}>
          {CRM_CATALOG.map((item) => {
            const selected = form.provider === item.provider;
            return (
              <button
                key={item.provider}
                type="button"
                onClick={() => selectCatalogProvider(item)}
                style={{
                  textAlign: "left",
                  background: selected ? Q.indigoSoft : Q.panel2,
                  border: `1px solid ${selected ? Q.indigo : Q.border}`,
                  borderRadius: 8,
                  padding: "9px 11px",
                  cursor: "pointer",
                }}
              >
                <div style={{ color: selected ? Q.white : Q.text, fontSize: 12.5, fontWeight: 700 }}>{item.provider}</div>
                <div style={{ color: Q.faint, fontSize: 10.5, marginTop: 2 }}>{item.category}</div>
              </button>
            );
          })}
        </div>
      </QCard>

      {/* API Key Configuration Form */}
      <QCard>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <div style={{ color: Q.white, fontSize: 14, fontWeight: 700 }}>
            2. Configure API Key &amp; Pipeline Access ({form.provider})
          </div>
          {activeCatalog && <QBadge label={activeCatalog.hint} color={Q.teal} bg={Q.tealSoft} />}
        </div>

        <form onSubmit={handleConnect} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", color: Q.muted, fontSize: 11.5, marginBottom: 4 }}>Connection Label</label>
            <input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder={`e.g. ${form.provider} Production`}
              style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}
            />
          </div>
          <div>
            <label style={{ display: "block", color: Q.muted, fontSize: 11.5, marginBottom: 4 }}>API Base URL / Zapier Hook URL</label>
            <input
              value={form.api_base_url}
              onChange={(e) => setForm({ ...form, api_base_url: e.target.value })}
              placeholder="https://..."
              style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}
            />
          </div>

          <div>
            <label style={{ display: "block", color: Q.muted, fontSize: 11.5, marginBottom: 4 }}>CRM API Key / Bearer Token *</label>
            <div style={{ position: "relative" }}>
              <input
                type={showKey ? "text" : "password"}
                value={form.api_key}
                onChange={(e) => setForm({ ...form, api_key: e.target.value })}
                placeholder="Paste your CRM API key or OAuth token..."
                style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 36px 8px 10px", color: Q.white, fontSize: 12.5 }}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: Q.muted, cursor: "pointer" }}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div>
            <label style={{ display: "block", color: Q.muted, fontSize: 11.5, marginBottom: 4 }}>Account ID / Org ID / SR Number</label>
            <input
              value={form.account_id}
              onChange={(e) => setForm({ ...form, account_id: e.target.value })}
              placeholder="Optional Account / Org / SR ID"
              style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}
            />
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ display: "block", color: Q.muted, fontSize: 11.5, marginBottom: 6 }}>Enable CRM API Capabilities</label>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {[
                ["cap_transcribe", "Transcribe Audio & Logs"],
                ["cap_audit", "AI Quality Auditing"],
                ["cap_analyze", "Analyze & Study Patterns (RCA/FCR/ACPT)"],
                ["cap_generate", "Generate Scorecards, Coaching & Reports"],
              ].map(([k, lbl]) => (
                <label key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: Q.white, fontSize: 12, background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 7, padding: "6px 10px", cursor: "pointer" }}>
                  <input type="checkbox" checked={Boolean(form[k])} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
                  {lbl}
                </label>
              ))}
            </div>
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, alignItems: "center" }}>
            <button
              type="submit"
              disabled={saving}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
            >
              <Key size={14} /> {saving ? "Connecting..." : `Save & Connect ${form.provider}`}
            </button>
          </div>
        </form>

        {err && <div style={{ color: Q.red, fontSize: 12.5, marginTop: 10 }}>{err}</div>}
        {msg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600, marginTop: 10 }}>✓ {msg}</div>}
      </QCard>

      {/* Connected CRMs Table */}
      <QCard style={{ padding: 0 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${Q.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: Q.white, fontWeight: 700, fontSize: 13.5 }}>3. Connected CRMs &amp; Sync Pipeline ({connections.length})</span>
        </div>
        {loading ? (
          <div style={{ padding: 16, color: Q.faint, fontSize: 12.5 }}>Loading connected CRMs...</div>
        ) : connections.length === 0 ? (
          <div style={{ padding: 16, color: Q.faint, fontSize: 12.5 }}>No CRMs connected yet. Select a provider above and enter its API key.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                  {["Provider", "Label", "API Endpoint", "Status", "Last Sync", "Actions"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {connections.map((c) => (
                  <tr key={c.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                    <td style={{ padding: "10px 14px", color: Q.teal, fontWeight: 700 }}>{c.provider}</td>
                    <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{c.label}</td>
                    <td style={{ padding: "10px 14px", color: Q.muted, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5 }}>{c.api_base_url}</td>
                    <td style={{ padding: "10px 14px" }}><QBadge label={c.status || "CONNECTED"} color={Q.green} bg={Q.greenSoft} /></td>
                    <td style={{ padding: "10px 14px", color: Q.faint, fontSize: 11.5 }}>{c.last_sync_at || "Not synced yet"}</td>
                    <td style={{ padding: "10px 14px", display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        disabled={syncingId === c.id}
                        onClick={() => handleSyncNow(c)}
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, background: Q.tealSoft, color: Q.teal, border: `1px solid ${Q.teal}44`, borderRadius: 6, padding: "5px 10px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
                      >
                        <Zap size={12} /> {syncingId === c.id ? "Running..." : "Sync, Transcribe & Audit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        style={{ background: "none", border: "none", color: Q.red, cursor: "pointer" }}
                        title="Remove Connection"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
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
