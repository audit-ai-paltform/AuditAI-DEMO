import React, { useState, useEffect } from "react";
import { Q, QCard, QKpi, QBadge, QSectionHeader, QCsvButton } from "./QalyzerTheme";
import { qalyzerApi, adminPortalApi, authApi } from "../../lib/api";

const CRM_STAGES = [
  ["Lead generation", 3],
  ["Lead qualification", 8],
  ["Initial outreach", 12],
  ["Discovery meeting", 20],
  ["Product demo", 30],
  ["Pilot / proof of concept", 45],
  ["Commercial proposal", 65],
  ["Contract and onboarding", 100],
  ["Renewal and expansion", 100],
  ["Lost", 0],
];

export function PlatformOwnerHub({ currentUser, onOpenClientAsSupport }) {
  const isMaster = ["master_admin", "super_admin"].includes((currentUser?.role || "").toLowerCase());
  const [subTab, setSubTab] = useState("clients");
  const [companies, setCompanies] = useState([]);
  const [plans, setPlans] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [activityLogs, setActivityLogs] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [trustItems, setTrustItems] = useState([]);
  const [crmLeads, setCrmLeads] = useState([]);
  const [crmAutomations, setCrmAutomations] = useState([]);
  const [crmReports, setCrmReports] = useState(null);
  const [secSettings, setSecSettings] = useState({ two_factor_required: false, ip_allow_list: "", session_timeout_minutes: 120, lock_after_wrong_passwords: 5 });
  const [tfaState, setTfaState] = useState({ loading: false, two_factor_enabled: false, two_factor_provider: "both", secret: "", qr_url: "", otpauth_uri: "", totp_code: "", error: "" });
  const [crmTab, setCrmTab] = useState("leads");

  const [newClientName, setNewClientName] = useState("");
  const [newSuggestion, setNewSuggestion] = useState({ title: "", description: "" });
  const [newLead, setNewLead] = useState({ company: "", contact_name: "", business_email: "", agents_count: 50, monthly_call_volume: 10000, stage: "Lead generation", value_per_month: 49999, qa_hiring_signal: false });
  const [msg, setMsg] = useState("");

  async function loadAll() {
    try {
      const [cRes, pRes, permRes, actRes, sugRes, trRes, lRes, aRes, secRes, repRes, tfaRes] = await Promise.all([
        adminPortalApi.getCompanies().catch(() => ({ data: [] })),
        qalyzerApi.getPlans().catch(() => ({ data: [] })),
        qalyzerApi.getPermissions().catch(() => ({ data: {} })),
        qalyzerApi.getActivityLogs().catch(() => ({ data: [] })),
        qalyzerApi.getSuggestions().catch(() => ({ data: [] })),
        qalyzerApi.getTrustCentre().catch(() => ({ data: [] })),
        qalyzerApi.getCrmLeads().catch(() => ({ data: [] })),
        qalyzerApi.getCrmAutomations().catch(() => ({ data: [] })),
        qalyzerApi.getSecuritySettings().catch(() => ({ data: null })),
        qalyzerApi.getCrmReports().catch(() => ({ data: null })),
        authApi.configure2FA({ action: "status", email: currentUser?.email || "admin@auditai.io" }).catch(() => null),
      ]);
      setCompanies(Array.isArray(cRes) ? cRes : (cRes?.data || []));
      setPlans(pRes?.data || []);
      setPermissions(permRes?.data || {});
      setActivityLogs(actRes?.data || []);
      setSuggestions(sugRes?.data || []);
      setTrustItems(trRes?.data || []);
      setCrmLeads(lRes?.data || []);
      setCrmAutomations(aRes?.data || []);
      if (secRes?.data) setSecSettings(secRes.data);
      if (repRes?.data) setCrmReports(repRes.data);
      if (tfaRes) {
        setTfaState((prev) => ({
          ...prev,
          two_factor_enabled: Boolean(tfaRes.two_factor_enabled),
          two_factor_provider: tfaRes.two_factor_provider || "both",
        }));
      }
    } catch {}
  }

  useEffect(() => { loadAll(); }, []);

  async function handleAddClient(e) {
    e.preventDefault();
    if (!newClientName.trim()) return;
    await adminPortalApi.upsertCompany({ company_name: newClientName.trim(), status: "ACTIVE" });
    await qalyzerApi.logActivity({ actor_email: currentUser?.email || "owner", actor_role: currentUser?.role || "master_admin", action: "CLIENT_CREATED", details: newClientName.trim() });
    setNewClientName("");
    setMsg("Client workspace created.");
    await loadAll();
  }

  async function handleOpenSupport(comp) {
    await qalyzerApi.logActivity({
      actor_email: currentUser?.email || "owner",
      actor_role: currentUser?.role || "master_admin",
      action: "OPEN_CLIENT_AS_SUPPORT",
      target_client_id: comp.company_name,
      details: `Opened ${comp.company_name} as support`,
    });
    if (onOpenClientAsSupport) onOpenClientAsSupport(comp);
    setMsg(`Support session logged for ${comp.company_name}.`);
    await loadAll();
  }

  async function togglePermission(roleKey, permKey) {
    const roleObj = permissions[roleKey] || {};
    const updated = { ...roleObj, [permKey]: !roleObj[permKey] };
    await qalyzerApi.updatePermissions({
      role_key: roleKey,
      role_label: roleObj.label || roleKey,
      scope: roleObj.scope || "own_client",
      permissions: updated,
      actor_email: currentUser?.email,
    });
    await loadAll();
  }

  async function handleAddSuggestion(e) {
    e.preventDefault();
    if (!newSuggestion.title.trim()) return;
    await qalyzerApi.saveSuggestion({ ...newSuggestion, submitted_by: currentUser?.email || "User" });
    setNewSuggestion({ title: "", description: "" });
    await loadAll();
  }

  async function handleAddLead(e) {
    e.preventDefault();
    if (!newLead.company.trim()) return;
    await qalyzerApi.saveCrmLead(newLead);
    setNewLead({ company: "", contact_name: "", business_email: "", agents_count: 50, monthly_call_volume: 10000, stage: "Lead generation", value_per_month: 49999, qa_hiring_signal: false });
    await loadAll();
  }

  const tabs = [
    ["clients", "Clients"],
    ["plans", "Plans & Billing"],
    ["access", "Access Control (DB)"],
    ["activity", "Activity Log"],
    ["suggestions", "Suggestions Inbox"],
    ["trust", "Trust Centre"],
    ...(isMaster ? [["sales_crm", "Sales CRM (Master Admin)"]] : []),
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="MODULE 22 · PLATFORM OWNER GOVERNANCE"
        title="Platform Owner & Master Admin Hub"
        subtitle="Clients, Plans & Billing, DB-backed RBAC, Activity Log, Suggestions Inbox, Trust Centre, and B2B Sales CRM."
      />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            style={{
              background: subTab === id ? Q.indigoSoft : Q.panel2,
              color: subTab === id ? Q.white : Q.muted,
              border: `1px solid ${subTab === id ? Q.indigo : Q.border}`,
              borderRadius: 8,
              padding: "7px 14px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600 }}>✓ {msg}</div>}

      {/* 1. Clients */}
      {subTab === "clients" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <QCard>
            <form onSubmit={handleAddClient} style={{ display: "flex", gap: 10 }}>
              <input value={newClientName} onChange={(e) => setNewClientName(e.target.value)} placeholder="New Client Organization Name" style={{ flex: 1, background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 12px", color: Q.white, fontSize: 13 }} />
              <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>+ Add Client</button>
            </form>
          </QCard>
          <QCard style={{ padding: 0 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                  {["Client", "Status", "Actions"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: Q.faint, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {companies.map((c, i) => (
                  <tr key={c.company_name || i} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                    <td style={{ padding: "10px 14px", color: Q.white, fontWeight: 600 }}>{c.company_name}</td>
                    <td style={{ padding: "10px 14px" }}><QBadge label={c.status || "ACTIVE"} color={c.status === "SUSPENDED" ? Q.red : Q.green} bg={c.status === "SUSPENDED" ? Q.redSoft : Q.greenSoft} /></td>
                    <td style={{ padding: "10px 14px", display: "flex", gap: 8 }}>
                      <button type="button" onClick={() => handleOpenSupport(c)} style={{ background: Q.tealSoft, color: Q.teal, border: `1px solid ${Q.teal}44`, borderRadius: 6, padding: "5px 10px", fontSize: 11.5, cursor: "pointer" }}>
                        Open as Support (Logged)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </QCard>
        </div>
      )}

      {/* 2. Plans & Billing */}
      {subTab === "plans" && (
        <QCard>
          <div style={{ color: Q.teal, fontSize: 11.5, fontWeight: 700, marginBottom: 10 }}>
            BILLING FORMULA: Invoice = plan_fee + max(0, audit_minutes - included) × extra_minute_price + max(0, seats - included) × extra_seat_price
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
            {plans.map((p) => (
              <QCard key={p.id} style={{ background: Q.panel2 }}>
                <div style={{ color: Q.white, fontSize: 16, fontWeight: 700 }}>{p.name}</div>
                <div style={{ color: Q.teal, fontSize: 22, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", margin: "6px 0" }}>₹{Number(p.plan_fee).toLocaleString()}/mo</div>
                <div style={{ color: Q.muted, fontSize: 12 }}>Included: {p.included_minutes.toLocaleString()} min · {p.included_seats} seats</div>
                <div style={{ color: Q.faint, fontSize: 11.5, marginTop: 4 }}>Overage: ₹{p.extra_minute_price}/min · ₹{p.extra_seat_price}/seat</div>
              </QCard>
            ))}
          </div>
        </QCard>
      )}

      {/* 3. DB-backed Access Control + Security Settings */}
      {subTab === "access" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <QCard>
            <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>SECURITY SETTINGS (DB-ENFORCED)</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, alignItems: "end" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, color: Q.white, fontSize: 12.5, background: Q.panel2, padding: 10, borderRadius: 8, border: `1px solid ${Q.border}` }}>
                <input type="checkbox" checked={Boolean(secSettings.two_factor_required)} onChange={(e) => setSecSettings({ ...secSettings, two_factor_required: e.target.checked })} />
                Require 2-Step Sign-In (2FA)
              </label>
              <div>
                <label style={{ display: "block", color: Q.muted, fontSize: 11, marginBottom: 4 }}>IP Allow-List (comma-separated)</label>
                <input value={secSettings.ip_allow_list || ""} onChange={(e) => setSecSettings({ ...secSettings, ip_allow_list: e.target.value })} placeholder="e.g. 103.21.44.0/24" style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
              </div>
              <div>
                <label style={{ display: "block", color: Q.muted, fontSize: 11, marginBottom: 4 }}>Session Timeout (Minutes)</label>
                <input type="number" value={secSettings.session_timeout_minutes || 120} onChange={(e) => setSecSettings({ ...secSettings, session_timeout_minutes: Number(e.target.value) })} style={{ width: "100%", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }} />
              </div>
              <button
                type="button"
                onClick={async () => {
                  await qalyzerApi.saveSecuritySettings({ ...secSettings, actor_email: currentUser?.email });
                  setMsg("Security settings saved (5-attempt lockout active).");
                }}
                style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                Save Security Policy
              </button>
            </div>
          </QCard>

          <QCard>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ color: Q.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>SUPER ADMIN 2FA AUTHENTICATOR (RFC 6238 TOTP)</div>
                <div style={{ color: Q.muted, fontSize: 12, marginTop: 2 }}>
                  Protect Super Admin sign-in ({currentUser?.email || "admin@auditai.io"}) with Google Authenticator or Microsoft Authenticator.
                </div>
              </div>
              <QBadge tone={tfaState.two_factor_enabled ? "green" : "amber"}>
                {tfaState.two_factor_enabled ? `2FA ACTIVE (${(tfaState.two_factor_provider || "both").toUpperCase()})` : "2FA NOT ENABLED"}
              </QBadge>
            </div>

            {tfaState.error && (
              <div style={{ color: "#fca5a5", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", borderRadius: 8, padding: "8px 12px", fontSize: 12, marginBottom: 10 }}>
                {tfaState.error}
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end" }}>
              <div>
                <label style={{ display: "block", color: Q.muted, fontSize: 11, marginBottom: 4 }}>Authenticator App</label>
                <select
                  value={tfaState.two_factor_provider}
                  onChange={(e) => setTfaState((p) => ({ ...p, two_factor_provider: e.target.value }))}
                  style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12 }}
                >
                  <option value="both">Both (Google & Microsoft Authenticator)</option>
                  <option value="google">Google Authenticator</option>
                  <option value="microsoft">Microsoft Authenticator</option>
                </select>
              </div>
              <button
                type="button"
                disabled={tfaState.loading}
                onClick={async () => {
                  setTfaState((p) => ({ ...p, loading: true, error: "" }));
                  try {
                    const res = await authApi.configure2FA({
                      action: "setup",
                      email: currentUser?.email || "admin@auditai.io",
                      provider: tfaState.two_factor_provider,
                      regenerate: true,
                    });
                    setTfaState((p) => ({
                      ...p,
                      loading: false,
                      secret: res?.secret || "",
                      qr_url: res?.qr_url || "",
                      otpauth_uri: res?.otpauth_uri || "",
                    }));
                    setMsg("Authenticator QR code generated. Scan with Google or Microsoft Authenticator and enter the 6-digit code to activate.");
                  } catch (e) {
                    setTfaState((p) => ({ ...p, loading: false, error: e.message || "Failed to generate 2FA secret" }));
                  }
                }}
                style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                {tfaState.loading ? "Generating..." : tfaState.qr_url ? "Regenerate QR & Secret" : "Setup Google / Microsoft Authenticator"}
              </button>
              {tfaState.two_factor_enabled && (
                <button
                  type="button"
                  disabled={tfaState.loading}
                  onClick={async () => {
                    setTfaState((p) => ({ ...p, loading: true, error: "" }));
                    try {
                      await authApi.configure2FA({
                        email: currentUser?.email || "admin@auditai.io",
                        enabled: false,
                        provider: tfaState.two_factor_provider,
                      });
                      setTfaState((p) => ({ ...p, loading: false, two_factor_enabled: false, qr_url: "", secret: "", totp_code: "" }));
                      setMsg("Super Admin 2FA disabled.");
                    } catch (e) {
                      setTfaState((p) => ({ ...p, loading: false, error: e.message || "Failed to disable 2FA" }));
                    }
                  }}
                  style={{ background: "rgba(239,68,68,0.18)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.4)", borderRadius: 8, padding: "9px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                >
                  Disable 2FA
                </button>
              )}
            </div>

            {tfaState.qr_url && (
              <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", background: Q.panel2, padding: 14, borderRadius: 10, border: `1px solid ${Q.border}` }}>
                <img src={tfaState.qr_url} alt="2FA QR Code" style={{ width: 150, height: 150, borderRadius: 8, background: "#fff", padding: 6 }} />
                <div style={{ flex: 1, minWidth: 240, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ color: Q.white, fontSize: 12.5, fontWeight: 600 }}>1. Scan QR in Google Authenticator or Microsoft Authenticator</div>
                  <div style={{ color: Q.muted, fontSize: 11.5 }}>
                    Or enter setup key manually: <code style={{ color: Q.teal, background: "rgba(45,212,191,0.1)", padding: "2px 6px", borderRadius: 4, fontFamily: "'JetBrains Mono', monospace" }}>{tfaState.secret}</code>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
                    <input
                      type="text"
                      maxLength={6}
                      value={tfaState.totp_code}
                      onChange={(e) => setTfaState((p) => ({ ...p, totp_code: e.target.value.replace(/\D/g, "") }))}
                      placeholder="Enter 6-digit code"
                      style={{ width: 150, background: Q.bg, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 13, letterSpacing: "0.2em", fontFamily: "'JetBrains Mono', monospace", textAlign: "center" }}
                    />
                    <button
                      type="button"
                      disabled={tfaState.loading || tfaState.totp_code.length !== 6}
                      onClick={async () => {
                        setTfaState((p) => ({ ...p, loading: true, error: "" }));
                        try {
                          await authApi.configure2FA({
                            email: currentUser?.email || "admin@auditai.io",
                            enabled: true,
                            provider: tfaState.two_factor_provider,
                            secret: tfaState.secret,
                            totp_code: tfaState.totp_code,
                          });
                          setTfaState((p) => ({ ...p, loading: false, two_factor_enabled: true, totp_code: "" }));
                          setMsg("Super Admin 2FA verified and enabled!");
                        } catch (e) {
                          setTfaState((p) => ({ ...p, loading: false, error: e.message || "Invalid 6-digit code" }));
                        }
                      }}
                      style={{ background: Q.teal, color: "#042f2e", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", opacity: tfaState.totp_code.length === 6 ? 1 : 0.5 }}
                    >
                      Verify & Enable 2FA
                    </button>
                  </div>
                </div>
              </div>
            )}
          </QCard>

          <QCard style={{ padding: 0, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                  <th style={{ textAlign: "left", padding: "10px 12px", color: Q.faint }}>Role</th>
                  {["see_all_clients", "billing_plans_usage", "sales_crm", "edit_scorecards", "human_reaudit", "create_coaching_ca", "download_reports"].map((perm) => (
                    <th key={perm} style={{ textAlign: "center", padding: "10px 8px", color: Q.faint }}>{perm}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(permissions).map(([rKey, rVal]) => (
                  <tr key={rKey} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                    <td style={{ padding: "9px 12px", color: Q.white, fontWeight: 600 }}>{rVal.label || rKey}</td>
                    {["see_all_clients", "billing_plans_usage", "sales_crm", "edit_scorecards", "human_reaudit", "create_coaching_ca", "download_reports"].map((perm) => (
                      <td key={perm} style={{ textAlign: "center", padding: "9px 8px" }}>
                        <input type="checkbox" checked={Boolean(rVal[perm])} onChange={() => togglePermission(rKey, perm)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </QCard>
        </div>
      )}

      {/* 4. Activity Log */}
      {subTab === "activity" && (
        <QCard style={{ padding: 0 }}>
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${Q.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: Q.white, fontWeight: 700, fontSize: 13 }}>Immutable Security &amp; Support Activity Log</span>
            <QCsvButton filename="qalyzer_activity_log.csv" rows={activityLogs} />
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                {["Timestamp", "Actor", "Role", "Action", "Target / Details", "IP"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "9px 12px", color: Q.faint }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activityLogs.map((l) => (
                <tr key={l.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <td style={{ padding: "8px 12px", color: Q.faint, fontFamily: "'JetBrains Mono', monospace" }}>{l.created_at}</td>
                  <td style={{ padding: "8px 12px", color: Q.white }}>{l.actor_email}</td>
                  <td style={{ padding: "8px 12px" }}><QBadge label={l.actor_role} /></td>
                  <td style={{ padding: "8px 12px", color: Q.teal, fontWeight: 600 }}>{l.action}</td>
                  <td style={{ padding: "8px 12px", color: Q.muted }}>{l.target_client_id || l.details}</td>
                  <td style={{ padding: "8px 12px", color: Q.faint, fontFamily: "'JetBrains Mono', monospace" }}>{l.ip_address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </QCard>
      )}

      {/* 5. Suggestions Inbox */}
      {subTab === "suggestions" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <QCard>
            <form onSubmit={handleAddSuggestion} style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: 10 }}>
              <input value={newSuggestion.title} onChange={(e) => setNewSuggestion({ ...newSuggestion, title: e.target.value })} placeholder="Suggestion Title" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
              <input value={newSuggestion.description} onChange={(e) => setNewSuggestion({ ...newSuggestion, description: e.target.value })} placeholder="Details..." style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
              <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Submit</button>
            </form>
          </QCard>
          <QCard style={{ padding: 0 }}>
            {suggestions.map((s) => (
              <div key={s.id} style={{ padding: "11px 16px", borderBottom: `1px solid ${Q.borderSoft}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ color: Q.white, fontWeight: 600, fontSize: 13 }}>{s.title}</div>
                  <div style={{ color: Q.muted, fontSize: 12 }}>{s.description} · By {s.submitted_by}</div>
                </div>
                <select
                  value={s.status || "New"}
                  onChange={async (e) => {
                    await qalyzerApi.saveSuggestion({ ...s, status: e.target.value });
                    await loadAll();
                  }}
                  style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "5px 9px", color: Q.teal, fontSize: 12, fontWeight: 600 }}
                >
                  <option value="New">New</option>
                  <option value="Planned">Planned</option>
                  <option value="Done">Done</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>
            ))}
          </QCard>
        </div>
      )}

      {/* 6. Trust Centre (8 items) */}
      {subTab === "trust" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          {(trustItems.length >= 8 ? trustItems : [
            ...trustItems,
            ...[
              { id: "enc", framework: "Encryption in transit and at rest", status: "In progress", auditor_report_issued: 0, notes: "TLS 1.3 + AES-256" },
              { id: "pentest", framework: "Independent penetration test", status: "Not started", auditor_report_issued: 0, notes: "Scheduled pre-launch" },
              { id: "residency", framework: "Data residency: India, UAE, EU", status: "In progress", auditor_report_issued: 0, notes: "Tenant region lock" },
              { id: "zeroret", framework: "Zero-retention mode", status: "In progress", auditor_report_issued: 0, notes: "In-memory processing" },
            ].filter((x) => !trustItems.some((t) => t.framework === x.framework)),
          ]).map((t) => (
            <QCard key={t.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ color: Q.white, fontWeight: 700, fontSize: 13.5 }}>{t.framework}</div>
                <select
                  value={t.status}
                  onChange={async (e) => {
                    try {
                      await qalyzerApi.saveTrustItem({ ...t, status: e.target.value });
                      await loadAll();
                    } catch (err) {
                      setMsg(err.message || "Cannot mark Certified until auditor report is issued.");
                    }
                  }}
                  style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 6, padding: "4px 8px", color: t.status === "Certified" ? Q.green : Q.amber, fontSize: 11.5, fontWeight: 600 }}
                >
                  <option value="Not started">Not started</option>
                  <option value="In progress">In progress</option>
                  <option value="Certified">Certified</option>
                </select>
              </div>
              <div style={{ color: Q.muted, fontSize: 12, marginTop: 8 }}>{t.notes}</div>
              <div style={{ color: Q.faint, fontSize: 11, marginTop: 6 }}>Auditor Report Issued: {t.auditor_report_issued ? "Yes" : "Pending"}</div>
            </QCard>
          ))}
        </div>
      )}

      {/* 7. Internal Sales CRM (Master Admin Only) */}
      {subTab === "sales_crm" && isMaster && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["leads", "pipeline", "followups", "demos", "pilots", "proposals", "reports", "automation"].map((t) => (
              <button key={t} type="button" onClick={() => setCrmTab(t)} style={{ background: crmTab === t ? Q.tealSoft : Q.panel2, color: crmTab === t ? Q.teal : Q.muted, border: `1px solid ${Q.border}`, borderRadius: 7, padding: "6px 12px", fontSize: 11.5, fontWeight: 600, textTransform: "capitalize", cursor: "pointer" }}>
                {t}
              </button>
            ))}
          </div>

          {crmTab === "leads" && (
            <>
              <QCard>
                <div style={{ color: Q.white, fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>Qalyzer – B2B SaaS Sales Pipeline · Add Lead</div>
                <form onSubmit={handleAddLead} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
                  <input value={newLead.company} onChange={(e) => setNewLead({ ...newLead, company: e.target.value })} placeholder="Company" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                  <input value={newLead.contact_name} onChange={(e) => setNewLead({ ...newLead, contact_name: e.target.value })} placeholder="Contact Name" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                  <input value={newLead.business_email} onChange={(e) => setNewLead({ ...newLead, business_email: e.target.value })} placeholder="Business Email" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                  <select value={newLead.stage} onChange={(e) => setNewLead({ ...newLead, stage: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }}>
                    {CRM_STAGES.map(([s, p]) => <option key={s} value={s}>{s} ({p}%)</option>)}
                  </select>
                  <input type="number" value={newLead.value_per_month} onChange={(e) => setNewLead({ ...newLead, value_per_month: Number(e.target.value) })} placeholder="MRR (₹)" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "7px 10px", color: Q.white, fontSize: 12 }} />
                  <label style={{ display: "flex", alignItems: "center", gap: 6, color: Q.white, fontSize: 12 }}>
                    <input type="checkbox" checked={newLead.qa_hiring_signal} onChange={(e) => setNewLead({ ...newLead, qa_hiring_signal: e.target.checked })} />
                    QA Hiring Signal
                  </label>
                  <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Save Lead</button>
                </form>
              </QCard>
              <QCard style={{ padding: 0 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${Q.border}` }}>
                      {["Company", "Contact", "Stage", "Win %", "MRR", "QA Hiring Signal"].map((h) => (
                        <th key={h} style={{ textAlign: "left", padding: "9px 12px", color: Q.faint }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {crmLeads.map((l) => (
                      <tr key={l.id} style={{ borderBottom: `1px solid ${Q.borderSoft}` }}>
                        <td style={{ padding: "9px 12px", color: Q.white, fontWeight: 600 }}>{l.company}</td>
                        <td style={{ padding: "9px 12px", color: Q.muted }}>{l.contact_name} ({l.business_email})</td>
                        <td style={{ padding: "9px 12px" }}><QBadge label={l.stage} /></td>
                        <td style={{ padding: "9px 12px", color: Q.teal, fontFamily: "'JetBrains Mono', monospace" }}>{l.win_probability}%</td>
                        <td style={{ padding: "9px 12px", color: Q.green, fontFamily: "'JetBrains Mono', monospace" }}>₹{Number(l.value_per_month || 0).toLocaleString()}</td>
                        <td style={{ padding: "9px 12px" }}>{l.qa_hiring_signal ? <QBadge label="Hiring QA" color={Q.green} bg={Q.greenSoft} /> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </QCard>
            </>
          )}

          {crmTab === "automation" && (
            <QCard style={{ padding: 0 }}>
              {crmAutomations.map((r) => (
                <div key={r.rule_key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderBottom: `1px solid ${Q.borderSoft}` }}>
                  <div>
                    <div style={{ color: Q.white, fontWeight: 600, fontSize: 13 }}>{r.label}</div>
                    <div style={{ color: Q.muted, fontSize: 12 }}>{r.action_description}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(r.enabled)}
                    onChange={async (e) => {
                      await qalyzerApi.saveCrmAutomation({ ...r, enabled: e.target.checked ? 1 : 0 });
                      await loadAll();
                    }}
                  />
                </div>
              ))}
            </QCard>
          )}

          {crmTab === "pipeline" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
              {CRM_STAGES.map(([stage, prob]) => {
                const items = crmLeads.filter((l) => l.stage === stage);
                return (
                  <QCard key={stage} style={{ padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ color: Q.white, fontWeight: 700, fontSize: 12 }}>{stage}</span>
                      <QBadge label={`${prob}%`} />
                    </div>
                    {items.length === 0 ? (
                      <div style={{ color: Q.faint, fontSize: 11 }}>No leads</div>
                    ) : (
                      items.map((l) => (
                        <div key={l.id} style={{ background: Q.panel2, borderRadius: 6, padding: 8, marginBottom: 6, border: `1px solid ${Q.borderSoft}` }}>
                          <div style={{ color: Q.teal, fontWeight: 600, fontSize: 12 }}>{l.company}</div>
                          <div style={{ color: Q.muted, fontSize: 11 }}>₹{Number(l.value_per_month || 0).toLocaleString()}/mo</div>
                        </div>
                      ))
                    )}
                  </QCard>
                );
              })}
            </div>
          )}

          {crmTab === "followups" && (
            <QCard>
              <div style={{ color: Q.white, fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Follow-ups &amp; 90-Day Renewals</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
                {["Overdue", "Today", "Next 7 Days", "Later", "Renewals in 90 Days"].map((bucket) => (
                  <div key={bucket} style={{ background: Q.panel2, padding: 12, borderRadius: 8, border: `1px solid ${Q.border}` }}>
                    <div style={{ color: Q.teal, fontWeight: 700, fontSize: 12 }}>{bucket}</div>
                    <div style={{ color: Q.white, fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                      {bucket === "Next 7 Days" ? crmLeads.length : 0}
                    </div>
                  </div>
                ))}
              </div>
            </QCard>
          )}

          {(crmTab === "demos" || crmTab === "pilots") && (
            <QCard>
              <div style={{ color: Q.white, fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
                {crmTab === "demos" ? "Discovery Meetings & Product Demos" : "Pilots & Success Checklist (≥ 85% AI Agreement)"}
              </div>
              {crmLeads.map((l) => (
                <div key={l.id} style={{ background: Q.panel2, padding: 10, borderRadius: 8, marginBottom: 8, border: `1px solid ${Q.border}` }}>
                  <div style={{ color: Q.white, fontWeight: 600, fontSize: 13 }}>{l.company} · {l.stage}</div>
                  <div style={{ color: Q.muted, fontSize: 12, marginTop: 4 }}>
                    {crmTab === "demos"
                      ? `Invite: "Hi ${l.contact_name || "Team"}, looking forward to showing Qalyzer's 100% omnichannel QA engine for ${l.company}."`
                      : "Checklist: AI Agreement ≥ 85% | Client QA Team Trained | Benefit Shown | Report Shared"}
                  </div>
                </div>
              ))}
            </QCard>
          )}

          {crmTab === "proposals" && (
            <QCard>
              <div style={{ color: Q.white, fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Proposals &amp; Contracts (NDA / MSA / DPA / Order Form)</div>
              {crmLeads.map((l) => (
                <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: Q.panel2, padding: 12, borderRadius: 8, marginBottom: 8, border: `1px solid ${Q.border}` }}>
                  <div>
                    <div style={{ color: Q.white, fontWeight: 600, fontSize: 13 }}>{l.company} · ₹{Number(l.value_per_month || 0).toLocaleString()}/mo</div>
                    <div style={{ color: Q.muted, fontSize: 11.5 }}>Contract Checklist: NDA · Master Services Agreement · DPA · Order Form</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await qalyzerApi.createCrmWorkspace({ lead_id: l.id, company: l.company, business_email: l.business_email, actor_email: currentUser?.email });
                      setMsg(`1-Click Client Workspace created for ${l.company}!`);
                      await loadAll();
                    }}
                    style={{ background: Q.green, color: "#070b14", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >
                    1-Click Create Client Workspace
                  </button>
                </div>
              ))}
            </QCard>
          )}

          {crmTab === "reports" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
              <QKpi label="Leads Generated" value={crmReports?.leads_generated ?? crmLeads.length} />
              <QKpi label="Qualified" value={crmReports?.qualified ?? 0} accent={Q.teal} />
              <QKpi label="Demos Completed" value={crmReports?.demos_completed ?? 0} accent={Q.indigo} />
              <QKpi label="Pilots Started" value={crmReports?.pilots_started ?? 0} accent={Q.amber} />
              <QKpi label="Deals Won" value={crmReports?.deals_won ?? 0} accent={Q.green} />
              <QKpi label="Monthly Recurring Rev" value={`₹${Number(crmReports?.mrr ?? 0).toLocaleString()}`} accent={Q.green} />
              <QKpi label="Win Rate" value={`${crmReports?.win_rate ?? 0}%`} accent={Q.teal} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}


export function SuggestUpdatePage({ currentUser, currentScreen = "dashboard" }) {
  const [form, setForm] = useState({ name: currentUser?.full_name || "", email: currentUser?.email || "", category: "New feature", priority: "Medium", description: "" });
  const [sentMsg, setSentMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!form.description.trim()) return;
    await qalyzerApi.saveSuggestion({
      submitted_by: form.name || form.email || "Anonymous",
      title: `[${form.priority}] ${form.category}`,
      category: form.category,
      description: `${form.description.trim()} (Screen: ${currentScreen})`,
      status: "New",
    });
    setForm({ ...form, description: "" });
    setSentMsg("Thank you! Your suggestion was sent straight to the Master Admin's Suggestions Inbox.");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <QSectionHeader
        eyebrow="FEEDBACK & ROADMAP"
        title="Suggest an Update"
        subtitle="Send a feature request, report change, or bug directly to the Master Admin Suggestions Inbox."
      />
      <QCard>
        <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name (optional)" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Your Email (optional)" style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            <option>New feature</option>
            <option>Change to a report</option>
            <option>Scorecard or language</option>
            <option>Bug</option>
            <option>Something else</option>
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} style={{ background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: "8px 10px", color: Q.white, fontSize: 12.5 }}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your suggestion..." rows={4} style={{ gridColumn: "1 / -1", background: Q.panel2, border: `1px solid ${Q.border}`, borderRadius: 8, padding: 10, color: Q.white, fontSize: 12.5 }} />
          <div>
            <button type="submit" style={{ background: Q.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
              Send Suggestion
            </button>
          </div>
        </form>
        {sentMsg && <div style={{ color: Q.green, fontSize: 12.5, fontWeight: 600, marginTop: 10 }}>✓ {sentMsg}</div>}
      </QCard>
    </div>
  );
}
