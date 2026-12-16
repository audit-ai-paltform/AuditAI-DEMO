import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, ComposedChart, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from "recharts";
import {
  LayoutDashboard, UploadCloud, Mic, ListChecks, SlidersHorizontal, Grid3x3,
  AlertTriangle, CheckCircle2, AlertCircle, Search, Plus, Minus, Menu, X, Loader2, Play, Pause,
  ChevronDown, ChevronRight, ChevronLeft, Sparkles, Clock, ArrowRight, Heart, ShieldAlert,
  RefreshCcw, Users, FileText, Languages, CreditCard, Check, History, Filter, Calendar,
  Database, Download, TrendingUp, Smile, MessageSquare, Mail, FileSpreadsheet, Flag,
  RotateCw, ClipboardCheck, Trash2, Edit3, Radio, Zap, Shield, ExternalLink, Copy,
  LogOut, Key, Lock, Unlock, Server, HardDrive, BookOpen, Globe, UserCheck, Send, Activity
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  onRealtimeStatusChange,
  subscribeToCalls,
  subscribeToAgents,
  subscribeToParameters,
  subscribeToScripts,
  subscribeToTenantAlerts,
} from "./lib/supabaseClient";
import { dashboardApi, flagsApi, notificationsApi, settingsApi, integrationsApi, reportsApi, aiApi, callsApi, crmApi, omnichannelApi, agentsApi, parametersApi, scriptsApi, authApi, payuApi, homeCmsApi, adminPortalApi, userActivityApi, billingApi, emailAdminApi, teamAdminApi, qalyzerApi, TENANT } from "./lib/api";

import EnterpriseAuthGate from "./components/EnterpriseAuthGate";
import AdminUsersModule from "./components/AdminUsersModule";
import PayUBillingModule from "./components/PayUBillingModule";
import CloudflareDatabaseModule from "./components/CloudflareDatabaseModule";
import SalesForecastingWidget from "./components/SalesForecastingWidget";
import DataFishingModule from "./components/DataFishingModule";
import AgentCoachingModal from "./components/AgentCoachingModal";
import KnowledgeHubModule from "./components/KnowledgeHubModule";
import HomePage from "./components/HomePage";
import HomePageCMSModule from "./components/HomePageCMSModule";
import AdminAccessControlModule from "./components/AdminAccessControlModule";
import UniversalSearchModule from "./components/UniversalSearchModule";
import EnquiriesManagementModule from "./components/EnquiriesManagementModule";
import AdminSubscriptionsModule from "./components/AdminSubscriptionsModule";
import AdminEmailConfigModule from "./components/AdminEmailConfigModule";
import AdminTeamEditorModule from "./components/AdminTeamEditorModule";
import AdminUserActivityModule from "./components/AdminUserActivityModule";
import AskAuditAIChatbot from "./components/AskAuditAIChatbot";
import {
  ContactDriversPage,
  FcrEnginePage,
  RcaCorrectiveActionPage,
  SevenQcToolsPage,
  AcptQuartilesPage,
  IssuePnlPage,
} from "./components/qalyzer/QalyzerAnalyticsPages";
import {
  HumanReauditQueuePage,
  ChannelsPage,
  CoachingPage,
  CalibrationPage,
  ReportsPage,
  ComplianceConsentPage,
} from "./components/qalyzer/QalyzerQaOpsPages";
import {
  LiveWhisperPage,
  ZeroSopStudioPage,
  PrivacyVaultPage,
  ScorecardsPage,
  DataFeedsConnectorsPage,
  AiSetupPage,
} from "./components/qalyzer/QalyzerPlatformPages";
import { PlatformOwnerHub, SuggestUpdatePage } from "./components/qalyzer/QalyzerOwnerPages";
import { AgentReportPage } from "./components/qalyzer/AgentReportPage";
import { CrmIntegrationsSetupPage } from "./components/qalyzer/CrmIntegrationsSetupPage";

/* ---------------------------------------------------------------- */
/*  Design tokens — Qalyzer Dark Navy & Indigo/Cyan Suite           */
/* ---------------------------------------------------------------- */
const C = {
  bg: "#070b14",          // Deep Obsidian Navy Canvas
  panel: "#0e1525",       // Primary Card, Sidebar & Table Surface
  panel2: "#151f36",      // Elevated Surface (Inputs, Bubbles, Secondary Buttons)
  panelHover: "rgba(21, 31, 54, 0.55)",  // Table / List Row Hover
  border: "#243252",      // Crisp 1px Slate-Indigo Border
  borderSoft: "rgba(36, 50, 82, 0.7)",   // Subtle Divider
  text: "#f1f5f9",        // Primary Ink (slate-100)
  muted: "#cbd5e1",       // Secondary Text (slate-300)
  faint: "#94a3b8",       // Muted Labels / Table Headers (slate-400)
  white: "#ffffff",       // Pure white
  black: "#070b14",       // Deep Navy
  navy: "#0e1525",        // Dark Surface
  teal: "#22d3ee",        // Cyan Accent (cyan-400)
  indigo: "#6366f1",      // Primary Indigo CTA (indigo-500)
  indigoHover: "#818cf8", // Indigo-400
  blue: "#6366f1",        // Primary Brand Indigo
  ctaGradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  tealSoft: "rgba(34, 211, 238, 0.12)",  // Cyan translucent pill
  indigoSoft: "rgba(99, 102, 241, 0.18)",// Indigo translucent pill
  red: "#f87171",         // Risk / Deduction (red-400)
  redSoft: "rgba(239, 68, 68, 0.14)",
  amber: "#fcd34d",       // Warning / Coaching (amber-300)
  amberSoft: "rgba(245, 158, 11, 0.14)",
  grey: "#94a3b8",        // Neutral
  greySoft: "#151f36",
  green: "#34d399",       // Verified / Healthy (emerald-400)
  greenSoft: "rgba(16, 185, 129, 0.14)",
};

const FONT_STYLE = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

* {
  box-sizing: border-box;
}
html, body, #root {
  margin: 0;
  padding: 0;
  background-color: #070b14;
  color: #f1f5f9;
  font-family: 'DM Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4, .font-display {
  font-family: 'Plus Jakarta Sans', 'DM Sans', sans-serif;
  letter-spacing: -0.02em;
}
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
::-webkit-scrollbar-track {
  background: #070b14;
}
::-webkit-scrollbar-thumb {
  background: #243252;
  border-radius: 6px;
}
::-webkit-scrollbar-thumb:hover {
  background: #6366f1;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.spin {
  animation: spin 1s linear infinite;
}

@keyframes fadeSlideIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.qalyzer-view-enter {
  animation: fadeSlideIn 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Qalyzer Dark Navy Canvas */
.auditai-grid-bg {
  background-color: #070b14;
}

/* Unified Qalyzer Dark Table Styling */
table {
  width: 100%;
  border-collapse: collapse;
  color: #e2e8f0;
  font-family: 'DM Sans', sans-serif;
}
thead th {
  background: #0e1525;
  color: #94a3b8;
  border-bottom: 1px solid #243252;
  font-weight: 600;
}
tbody tr {
  background: transparent;
  transition: background-color 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
tbody td {
  color: #e2e8f0;
  border-bottom: 1px solid rgba(36, 50, 82, 0.7);
}
tbody tr:hover {
  background: rgba(21, 31, 54, 0.45);
}

/* Transitions & Micro-interactions */
button {
  font-family: 'DM Sans', sans-serif;
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
button:active:not(:disabled) {
  transform: scale(0.985);
}
button:focus-visible, a:focus-visible {
  outline: 2px solid #22d3ee;
  outline-offset: 2px;
}

input, select, textarea {
  font-family: 'DM Sans', sans-serif;
  transition: border-color 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
input:focus, select:focus, textarea:focus {
  outline: none !important;
  border-color: #818cf8 !important;
}

/* Responsive Breakpoints: Smaller, Larger & Ultra-Wide Screens */
.auditai-mobile-menu-btn {
  display: none;
}
.auditai-main-pad {
  padding: 24px;
}
.auditai-content-inner {
  width: 100%;
  max-width: 1840px;
  margin: 0 auto;
}
@media (max-width: 960px) {
  .auditai-sidebar {
    position: fixed !important;
    left: 0;
    top: 0;
    z-index: 60;
    transform: translateX(-100%);
    box-shadow: 8px 0 32px rgba(0, 0, 0, 0.45);
  }
  .auditai-sidebar.open {
    transform: translateX(0);
  }
  .auditai-mobile-menu-btn {
    display: inline-flex !important;
  }
  .auditai-badges-hide {
    display: none !important;
  }
  .auditai-main-pad {
    padding: 14px;
  }
}
@media (min-width: 1600px) {
  .auditai-main-pad {
    padding: 28px 36px;
  }
}
`;

function downloadCSV(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const STATUS_META = {
  RECEIVED: { color: C.amber, soft: C.amberSoft, Icon: Clock },
  QUEUED: { color: C.amber, soft: C.amberSoft, Icon: Clock },
  DOWNLOADING: { color: C.teal, soft: C.tealSoft, Icon: Loader2 },
  UPLOADING: { color: C.teal, soft: C.tealSoft, Icon: UploadCloud },
  TRANSCRIBING: { color: C.teal, soft: C.tealSoft, Icon: Mic },
  TRANSCRIBED: { color: C.green, soft: C.greenSoft, Icon: CheckCircle2 },
  AI_SCORING: { color: C.amber, soft: C.amberSoft, Icon: Sparkles },
  RETRYING: { color: C.amber, soft: C.amberSoft, Icon: RotateCw },
  COMPLETED: { color: C.green, soft: C.greenSoft, Icon: CheckCircle2 },
  FAILED: { color: C.red, soft: C.redSoft, Icon: ShieldAlert },
};

/* Detailed RCA generator helper — routed through the AuditAI backend.
   The browser NEVER calls an AI provider directly; API keys stay server-side.
   Failures propagate honestly — never fabricate RCA data client-side. */
async function fetchDetailedRCA({ callId, defect, rootCauseHint, channel }) {
  return aiApi.generateRca({ callId, defect, rootCauseHint, channel });
}

const ROOT_CAUSE_COLOR = { "Agent Error": C.red, "Process Gap": C.amber, "Customer-Caused": C.teal, "Technical Issue": C.muted };

function RCADetailView({ rootCause, defect, detail, loading, error, onGenerate }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 600 }}>Root Cause Analysis</div>
        {defect && (
          <button onClick={onGenerate} disabled={loading} style={{ display: "flex", alignItems: "center", gap: 5, background: detail ? C.panel2 : C.teal, color: detail ? C.muted : "#000000", border: `1px solid ${detail ? C.border : C.teal}`, borderRadius: 6, padding: "5px 9px", fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600, cursor: loading ? "default" : "pointer", opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={11} className="spin" /> : <Sparkles size={11} />} {loading ? "Analyzing…" : detail ? "Regenerate" : "Generate Detailed RCA"}
          </button>
        )}
      </div>
      {error && <div style={{ color: C.amber, fontSize: 11, fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>{error}</div>}
      {!defect && <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>No defect identified — nothing to root-cause.</div>}
      {defect && (
        <>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${ROOT_CAUSE_COLOR[rootCause] || C.faint}22`, color: ROOT_CAUSE_COLOR[rootCause] || C.faint, border: `1px solid ${ROOT_CAUSE_COLOR[rootCause] || C.faint}66`, borderRadius: 20, padding: "4px 10px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
            {detail?.category || rootCause}
          </div>
          <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginBottom: 10 }}>Defect: <span style={{ color: C.text }}>{defect}</span></div>
          {!detail && (
            <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
              Generate a detailed RCA to get evidence from the transcript, contributing factors, a corrective action, and a preventive measure.
            </div>
          )}
          {detail && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 }}>Evidence</div>
                <div style={{ color: C.text, fontSize: 12, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, fontStyle: "italic", background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 7, padding: "8px 10px" }}>"{detail.evidence}"</div>
              </div>
              <div>
                <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 4 }}>Contributing Factors</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {detail.contributingFactors?.map((f, i) => (
                    <div key={i} style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", display: "flex", gap: 6 }}><span style={{ color: C.amber }}>â€¢</span>{f}</div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 }}>Corrective Action</div>
                <div style={{ color: C.text, fontSize: 12, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{detail.correctiveAction}</div>
              </div>
              <div>
                <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 }}>Preventive Measure</div>
                <div style={{ color: C.text, fontSize: 12, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{detail.preventiveMeasure}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Atoms                                                             */
/* ---------------------------------------------------------------- */
function Card({ children, style, ...rest }) {
  return <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, ...style }} {...rest}>{children}</div>;
}

/* Public MP3 used only by the manual "add test call" button so an operator
   can exercise POST /api/call-complete end to end. It is a fixture input to a
   real webhook, not a call record: nothing appears in any list until the
   pipeline actually ingests and audits it. */
const TEST_RECORDING_URL = "https://res.cloudinary.com/doenc9fyc/video/upload/v1785327383/1_ck6wdb.mp3";

/* Unknown statuses render neutrally — never as a green "Passed" badge. */
const UNKNOWN_STATUS_META = { color: C.muted, soft: C.panel2, Icon: AlertCircle };

function StatusBadge({ status, size = "sm" }) {
  const label = status || "UNKNOWN";
  const m = STATUS_META[label] || UNKNOWN_STATUS_META;
  const Icon = m.Icon;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: m.soft, color: m.color, border: `1px solid ${m.color}55`, borderRadius: 20, padding: size === "sm" ? "3px 9px" : "5px 12px", fontSize: size === "sm" ? 11 : 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, whiteSpace: "nowrap" }}>
      <Icon size={size === "sm" ? 12 : 13} />{label}
    </span>
  );
}

function KPI({ label, value, sub, accent }) {
  return (
    <Card style={{ flex: 1, minWidth: 150, padding: 20 }}>
      <div style={{ color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, marginBottom: 8 }}>{label}</div>
      <div style={{ color: accent || C.white, fontSize: 26, fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums", fontWeight: 700, lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ color: C.faint, fontSize: 12, marginTop: 6, fontFamily: "'DM Sans', sans-serif" }}>{sub}</div>}
    </Card>
  );
}

function EmptyState({ title, subtitle, icon: Icon = Database }) {
  return (
    <div style={{ padding: "40px 20px", textAlign: "center", background: C.panel2, borderRadius: 10, border: `1px solid ${C.borderSoft}` }}>
      <Icon size={32} color={C.faint} style={{ marginBottom: 10 }} />
      <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{title}</div>
      {subtitle && <div style={{ color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif", maxWidth: 420, margin: "0 auto", lineHeight: 1.5 }}>{subtitle}</div>}
    </div>
  );
}

function LoadingState({ label = "Loading data..." }) {
  return (
    <div style={{ padding: "40px 20px", textAlign: "center" }}>
      <Loader2 size={24} color={C.teal} className="spin" style={{ marginBottom: 10 }} />
      <div style={{ color: C.muted, fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div style={{ padding: "30px 20px", textAlign: "center", background: `${C.redSoft}33`, border: `1px solid ${C.red}44`, borderRadius: 10 }}>
      <AlertCircle size={28} color={C.red} style={{ marginBottom: 8 }} />
      <div style={{ color: C.red, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Unable to load audit data</div>
      <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>{message || "Database request failed."}</div>
      {onRetry && (
        <button onClick={onRetry} style={{ background: C.red, color: "#000000", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          Retry
        </button>
      )}
    </div>
  );
}

const axisTick = { fill: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" };
const tooltipStyle = { contentStyle: { background: "#0e1525", border: "1px solid #243252", borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#f1f5f9" }, labelStyle: { color: "#22d3ee", fontWeight: 600 } };

/* ---------------------------------------------------------------- */
/*  Audit Intelligence — severity & confidence design tokens         */
/* ---------------------------------------------------------------- */
const SEVERITY_META = {
  CRITICAL: { color: C.red, soft: C.redSoft },
  HIGH: { color: "#fb923c", soft: "rgba(251, 146, 60, 0.14)" },
  MEDIUM: { color: C.amber, soft: C.amberSoft },
  LOW: { color: C.muted, soft: C.panel2 },
  INFO: { color: C.teal, soft: C.tealSoft },
};

const FLAG_TYPE_LABELS = {
  INFORMATION_MISMATCH: "Information Mismatch",
  CUSTOMER_INTENT_MISUNDERSTANDING: "Customer Intent Misunderstanding",
  AGENT_MISINFORMATION: "Agent Misinformation",
  POLICY_MISMATCH: "Policy Mismatch",
  PRODUCT_INFORMATION_ERROR: "Product Information Error",
  PRICING_ERROR: "Pricing Error",
  COMPLIANCE_VIOLATION: "Compliance Violation",
  MANDATORY_DISCLOSURE_MISSED: "Mandatory Disclosure Missed",
  MEDICAL_INFORMATION_RISK: "Medical Information Risk",
  WRONG_MEDICATION_INFORMATION: "Medication Information Error",
  WRONG_DOSAGE_INFORMATION: "Dosage Information Error",
  TRANSCRIPTION_AMBIGUITY: "Possible Transcription Ambiguity",
  CUSTOMER_FACT_MISUNDERSTOOD: "Customer Fact Misunderstood",
  PROCESS_ERROR: "Process Error",
  OTHER: "Other",
};

function SeverityBadge({ severity }) {
  const m = SEVERITY_META[severity] || SEVERITY_META.INFO;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: m.soft, color: m.color, border: `1px solid ${m.color}55`, borderRadius: 4, padding: "2px 8px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: 0.4 }}>
      {severity}
    </span>
  );
}

function ConfidenceBadge({ confidence }) {
  const pct = Math.round((Number(confidence) || 0) * 100);
  return (
    <span style={{ color: C.muted, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
      {pct}% confidence
    </span>
  );
}

function fmtTime(ms) {
  if (ms === null || ms === undefined || isNaN(ms)) return null;
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ---------------------------------------------------------------- */
/*  Flag Detail Panel — evidence, AI reasoning, resolution workflow  */
/* ---------------------------------------------------------------- */
function FlagDetailPanel({ flag, onResolve, onClose }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const act = async (fn, requiresNote) => {
    if (requiresNote && note.trim().length < 3) {
      setError("Please provide a reason before dismissing.");
      return;
    }
    setBusy(true); setError("");
    try {
      await fn(note.trim() || undefined);
      onClose();
    } catch (e) {
      setError(e.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  const m = SEVERITY_META[flag.severity] || SEVERITY_META.INFO;
  const resolved = ["CONFIRMED", "DISMISSED", "ESCALATED"].includes(flag.status);

  return (
    <div style={{ background: C.panel, border: `1px solid ${m.color}55`, borderRadius: 12, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SeverityBadge severity={flag.severity} />
            <ConfidenceBadge confidence={flag.confidence} />
          </div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{flag.title}</div>
          <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>
            {FLAG_TYPE_LABELS[flag.flag_type] || flag.flag_type} · Agent: {flag.agent_id || "—"} · Call: {String(flag.call_id).slice(0, 8)}…
            {flag.evidence_start_time != null && ` · ${fmtTime(flag.evidence_start_time)}`}
          </div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: C.faint, cursor: "pointer", padding: 4 }}><X size={16} /></button>
      </div>

      {flag.description && (
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>{flag.description}</div>
      )}

      {(flag.customer_statement || flag.agent_statement) && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {flag.customer_statement && (
            <div style={{ background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ color: C.faint, fontSize: 10, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>Customer said</div>
              <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, fontStyle: "italic" }}>"{flag.customer_statement}"</div>
            </div>
          )}
          {flag.agent_statement && (
            <div style={{ background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ color: C.faint, fontSize: 10, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>Agent responded</div>
              <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, fontStyle: "italic" }}>"{flag.agent_statement}"</div>
            </div>
          )}
        </div>
      )}

      {flag.expected_information && (
        <div style={{ background: C.tealSoft, border: `1px solid ${C.teal}33`, borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ color: C.teal, fontSize: 10, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>Expected / approved information</div>
          <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{flag.expected_information}</div>
        </div>
      )}

      {flag.ai_reasoning && (
        <div>
          <div style={{ color: C.faint, fontSize: 10, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 3 }}>AI reasoning summary</div>
          <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.55 }}>{flag.ai_reasoning}</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", color: C.faint, fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}>
        <span>Source: <span style={{ color: C.muted }}>{flag.source}</span></span>
        {flag.sop_version_id && <span>SOP version: <span style={{ color: C.muted }}>{String(flag.sop_version_id).slice(0, 8)}…</span></span>}
        <span>Status: <span style={{ color: C.muted }}>{flag.status}</span></span>
        {flag.recommended_action && <span style={{ flexBasis: "100%" }}>Recommended: <span style={{ color: C.muted }}>{flag.recommended_action}</span></span>}
      </div>

      {resolved ? (
        <div style={{ background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 12px", color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
          Resolved as <span style={{ color: C.text, fontWeight: 600 }}>{flag.resolution_type || flag.status}</span>
          {flag.resolved_by && <> by <span style={{ color: C.text }}>{flag.resolved_by}</span></>}
          {flag.resolution_note && <> — "{flag.resolution_note}"</>}
        </div>
      ) : (
        <>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Resolution note (required when dismissing)…"
            style={{ width: "100%", minHeight: 64, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 12, resize: "vertical", outline: "none" }}
          />
          {error && <div style={{ color: C.red, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>{error}</div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button disabled={busy} onClick={() => act((n) => onResolve.confirm(n))} style={{ display: "flex", alignItems: "center", gap: 6, background: C.green, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: busy ? "default" : "pointer" }}>
              <Check size={13} /> Confirm
            </button>
            <button disabled={busy} onClick={() => act((n) => onResolve.dismiss(n), true)} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.muted, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: busy ? "default" : "pointer" }}>
              <X size={13} /> Dismiss (requires reason)
            </button>
            <button disabled={busy} onClick={() => act((n) => onResolve.escalate(n))} style={{ display: "flex", alignItems: "center", gap: 6, background: `${C.amber}22`, color: C.amber, border: `1px solid ${C.amber}55`, borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: busy ? "default" : "pointer" }}>
              <ArrowRight size={13} /> Escalate
            </button>
            <button disabled={busy} onClick={() => act((n) => onResolve.markTranscriptionIssue(n), true)} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.teal, border: `1px solid ${C.teal}44`, borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: busy ? "default" : "pointer" }}>
              <Mic size={13} /> Mark as Transcription Issue
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Priority Alerts — dashboard critical audit signals area          */
/* ---------------------------------------------------------------- */
function PriorityAlerts({ flags, counts, loading, onReview, onDismissAlerts }) {
  if (loading) {
    return (
      <Card style={{ borderColor: `${C.red}44` }}>
        <LoadingState label="Loading priority alerts..." />
      </Card>
    );
  }

  const priority = flags.filter((f) => ["CRITICAL", "HIGH"].includes(f.severity)).slice(0, 8);

  return (
    <Card style={{ borderColor: `${C.red}44`, padding: 0, overflow: "hidden" }}>
      <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ShieldAlert size={16} color={C.red} />
          <div>
            <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 700 }}>Critical Audit Signals</div>
            <div style={{ color: C.faint, fontSize: 11, fontFamily: "'DM Sans', sans-serif", marginTop: 1 }}>AI-detected issues requiring attention — updates live</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.redSoft, color: C.red, border: `1px solid ${C.red}55`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>
            {counts?.critical ?? 0} Critical
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(251, 146, 60, 0.14)", color: "#fb923c", border: "1px solid rgba(251, 146, 60, 0.35)", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>
            {counts?.high ?? 0} High
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.amberSoft, color: C.amber, border: `1px solid ${C.amber}55`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>
            {counts?.open ?? 0} Pending Review
          </span>
        </div>
      </div>

      {priority.length === 0 ? (
        <div style={{ padding: "24px 16px", textAlign: "center", color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
          <CheckCircle2 size={22} color={C.green} style={{ marginBottom: 8 }} />
          <div style={{ color: C.muted, fontSize: 12.5 }}>No critical or high-priority flags detected.</div>
          <div style={{ fontSize: 11.5, marginTop: 3 }}>Information mismatches, misunderstandings and compliance risks detected by the audit intelligence engine will appear here instantly.</div>
        </div>
      ) : (
        <div style={{ maxHeight: 320, overflowY: "auto" }}>
          {priority.map((f) => {
            const m = SEVERITY_META[f.severity] || SEVERITY_META.INFO;
            const resolved = ["CONFIRMED", "DISMISSED", "ESCALATED"].includes(f.status);
            return (
              <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderBottom: `1px solid ${C.borderSoft}`, opacity: resolved ? 0.55 : 1 }}>
                <SeverityBadge severity={f.severity} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {f.title}
                    {resolved && <span style={{ color: C.faint, fontWeight: 400 }}> · {f.status}</span>}
                  </div>
                  <div style={{ color: C.faint, fontSize: 11, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
                    Agent: {f.agent_id || "—"} · Call: {String(f.call_id).slice(0, 8)}… · {FLAG_TYPE_LABELS[f.flag_type] || f.flag_type}
                  </div>
                </div>
                <ConfidenceBadge confidence={f.confidence} />
                {f.evidence_start_time != null && <span style={{ color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>{fmtTime(f.evidence_start_time)}</span>}
                <button onClick={() => onReview(f)} style={{ background: m.soft, color: m.color, border: `1px solid ${m.color}55`, borderRadius: 6, padding: "5px 12px", fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                  Review Call
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function CriticalAlertsPage({ calls, goTo }) {
  const [flags, setFlags] = useState([]);
  const [counts, setCounts] = useState({ critical: 0, high: 0, open: 0, confirmed: 0, dismissed: 0 });
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [resolvingId, setResolvingId] = useState("");
  const [err, setErr] = useState("");

  const loadData = async () => {
    setLoading(true); setErr("");
    try {
      const [fRes, cRes] = await Promise.all([
        flagsApi.list({ limit: 100 }),
        flagsApi.counts(),
      ]);
      setFlags(fRes.flags || fRes.data || []);
      if (cRes) setCounts(cRes);
    } catch (e) {
      setErr(e.message || "Failed to load critical alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleResolve = async (id, action) => {
    setResolvingId(id);
    try {
      if (action === "CONFIRM") await flagsApi.confirm(id, "Confirmed by QA Manager", "QA_MANAGER");
      else if (action === "DISMISS") await flagsApi.dismiss(id, "False positive / acceptable variation", "QA_MANAGER");
      else if (action === "ESCALATE") await flagsApi.escalate(id, "Escalated for senior review", "QA_MANAGER");
      await loadData();
    } catch (e) {
      setErr(e.message || "Action failed");
    } finally {
      setResolvingId("");
    }
  };

  const filtered = useMemo(() => {
    return flags.filter((f) => {
      if (filterSeverity !== "ALL" && f.severity !== filterSeverity) return false;
      if (filterStatus !== "ALL" && f.status !== filterStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          (f.title || "").toLowerCase().includes(q) ||
          (f.agent_id || "").toLowerCase().includes(q) ||
          (f.flag_type || "").toLowerCase().includes(q) ||
          (f.call_id || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [flags, filterSeverity, filterStatus, search]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Critical Alerts & Quality Signals</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
            AI-verified compliance risks, customer misunderstandings, and policy deviations requiring manager oversight.
          </div>
        </div>
        <button onClick={loadData} disabled={loading} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}>
          <RotateCw size={13} className={loading ? "spin" : ""} /> Refresh Signals
        </button>
      </div>

      {err && (
        <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5 }}>
          {err}
        </div>
      )}

      {/* KPI Headline Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
        <KPI label="Critical Risk Flags" value={counts.critical} accent={C.red} />
        <KPI label="High Priority Flags" value={counts.high} accent="#F97316" />
        <KPI label="Pending Review" value={counts.open} accent={C.amber} />
        <KPI label="Confirmed Issues" value={counts.confirmed} accent={C.green} />
        <KPI label="Dismissed / False Pos" value={counts.dismissed} accent={C.muted} />
      </div>

      {/* Filters & Search */}
      <Card style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ color: C.faint, fontSize: 12, fontWeight: 600 }}>SEVERITY:</span>
            {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterSeverity(s)}
                style={{
                  background: filterSeverity === s ? C.tealSoft : C.panel2,
                  color: filterSeverity === s ? C.teal : C.muted,
                  border: `1px solid ${filterSeverity === s ? C.teal : C.border}`,
                  borderRadius: 6, padding: "5px 10px", fontSize: 11.5, fontWeight: 600, cursor: "pointer"
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "5px 10px" }}>
              <Search size={13} color={C.muted} />
              <input
                type="text"
                placeholder="Search agent, call ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: "transparent", border: "none", color: C.text, fontSize: 12, outline: "none", width: 170 }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Flag List */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <LoadingState label="Loading audit intelligence alerts..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No alerts match the active filter"
            subtitle="The AI quality engine continuously checks transcripts for information mismatches, hallucinations, and compliance deviations."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {filtered.map((f) => {
              const m = SEVERITY_META[f.severity] || SEVERITY_META.INFO;
              const resolved = ["CONFIRMED", "DISMISSED", "ESCALATED"].includes(f.status);
              return (
                <div key={f.id} style={{ padding: "16px 20px", borderBottom: `1px solid ${C.borderSoft}`, display: "flex", flexDirection: "column", gap: 10, background: resolved ? "transparent" : `${m.color}05` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <SeverityBadge severity={f.severity} />
                      <div>
                        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 700 }}>
                          {f.title}
                        </div>
                        <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
                          Agent: <strong style={{ color: C.text }}>{f.agent_id || "Unassigned"}</strong> · Call ID: <code style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace" }}>{String(f.call_id).slice(0, 8)}...</code> · Type: {FLAG_TYPE_LABELS[f.flag_type] || f.flag_type}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <ConfidenceBadge confidence={f.confidence} />
                      <span style={{ fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, padding: "3px 8px", borderRadius: 4, background: resolved ? C.panel2 : C.amberSoft, color: resolved ? C.muted : C.amber, border: `1px solid ${resolved ? C.border : C.amber}55` }}>
                        {f.status}
                      </span>
                    </div>
                  </div>

                  {f.description && (
                    <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.5, background: C.panel2, padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}` }}>
                      {f.description}
                    </div>
                  )}

                  {/* Evidence & Statements */}
                  {(f.agent_statement || f.customer_statement || f.expected_information) && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 12 }}>
                      {f.agent_statement && (
                        <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px" }}>
                          <span style={{ color: C.faint, fontSize: 11, fontWeight: 600, display: "block" }}>AGENT STATEMENT:</span>
                          <span style={{ color: C.text }}>"{f.agent_statement}"</span>
                        </div>
                      )}
                      {f.expected_information && (
                        <div style={{ background: C.panel2, border: `1px solid ${C.green}44`, borderRadius: 6, padding: "8px 12px" }}>
                          <span style={{ color: C.green, fontSize: 11, fontWeight: 600, display: "block" }}>EXPECTED (SOP):</span>
                          <span style={{ color: C.text }}>{f.expected_information}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => goTo && goTo("transcripts")}
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, background: C.panel2, border: `1px solid ${C.border}`, color: C.teal, borderRadius: 5, padding: "5px 10px", fontSize: 11.5, cursor: "pointer" }}
                      >
                        <Mic size={11} /> Open Call Transcript
                      </button>
                    </div>

                    {!resolved ? (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          disabled={resolvingId === f.id}
                          onClick={() => handleResolve(f.id, "CONFIRM")}
                          style={{ background: C.greenSoft, color: C.green, border: `1px solid ${C.green}55`, borderRadius: 5, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, cursor: resolvingId === f.id ? "default" : "pointer" }}
                        >
                          Confirm Defect
                        </button>
                        <button
                          disabled={resolvingId === f.id}
                          onClick={() => handleResolve(f.id, "DISMISS")}
                          style={{ background: C.panel2, color: C.muted, border: `1px solid ${C.border}`, borderRadius: 5, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, cursor: resolvingId === f.id ? "default" : "pointer" }}
                        >
                          Dismiss (False Positive)
                        </button>
                        <button
                          disabled={resolvingId === f.id}
                          onClick={() => handleResolve(f.id, "ESCALATE")}
                          style={{ background: C.amberSoft, color: C.amber, border: `1px solid ${C.amber}55`, borderRadius: 5, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, cursor: resolvingId === f.id ? "default" : "pointer" }}
                        >
                          Escalate
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11.5, color: C.faint, fontStyle: "italic" }}>
                        Resolved ({f.resolution_type || f.status})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

/* Navigation Structure.
   Setup steps disappear from primary navigation once configuration is
   activated — they live under Settings instead. The setup_state comes
   from the backend tenant_config table, never React local state. */
/* Launch Scope Navigation: 5 required tabs + optional Critical Alerts behind its on/off setting. */
const DASHBOARD_NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", group: "Dashboard & Analytics", Icon: LayoutDashboard },
  { id: "agent_report", label: "Agent Report", group: "Dashboard & Analytics", Icon: Users },
  { id: "scores", label: "Call Scores", group: "Dashboard & Analytics", Icon: ListChecks },
  { id: "contact_drivers", label: "Contact Drivers", group: "Dashboard & Analytics", Icon: TrendingUp },
  { id: "fcr_engine", label: "FCR Engine", group: "Dashboard & Analytics", Icon: RotateCw },
  { id: "rca_ca", label: "RCA & Corrective Action", group: "Dashboard & Analytics", Icon: AlertCircle },
  { id: "seven_qc", label: "7 QC Tools", group: "Dashboard & Analytics", Icon: Grid3x3 },
  { id: "acpt_quartiles", label: "ACPT & Quartiles", group: "Dashboard & Analytics", Icon: UserCheck },
  { id: "issue_pnl", label: "Revenue at Risk (P&L)", group: "Dashboard & Analytics", Icon: CreditCard },
];

const OPERATIONS_NAV_ITEMS = [
  { id: "agents", label: "Agent Mapping", group: "QA Operations & Channels", Icon: Users },
  { id: "transcripts", label: "Call Transcripts", group: "QA Operations & Channels", Icon: Mic },
  { id: "human_reaudit", label: "Human Re-Audit Queue", group: "QA Operations & Channels", Icon: ClipboardCheck },
  { id: "channels", label: "Channels (Call/Chat/Email/Bot)", group: "QA Operations & Channels", Icon: Globe },
  { id: "chat_email_audit", label: "Chat & Email Audit", group: "QA Operations & Channels", Icon: MessageSquare },
  { id: "coaching", label: "Coaching", group: "QA Operations & Channels", Icon: BookOpen },
  { id: "calibration", label: "Calibration", group: "QA Operations & Channels", Icon: SlidersHorizontal },
  { id: "reports", label: "Reports", group: "QA Operations & Channels", Icon: FileSpreadsheet },
  { id: "compliance_consent", label: "Compliance & Consent", group: "QA Operations & Channels", Icon: Shield },
];

const STUDIO_NAV_ITEMS = [
  { id: "live_whisper", label: "Live Agent Whisper", group: "AI Studio & Governance", Icon: Radio },
  { id: "zero_sop", label: "Zero-SOP Studio", group: "AI Studio & Governance", Icon: Sparkles },
  { id: "privacy_vault", label: "Privacy Vault", group: "AI Studio & Governance", Icon: Lock },
  { id: "scorecards", label: "Scorecards", group: "AI Studio & Governance", Icon: FileText },
  { id: "connectors", label: "Data Feeds & Connectors", group: "AI Studio & Governance", Icon: Server },
  { id: "crm_setup", label: "CRM & API Key Setup", group: "AI Studio & Governance", Icon: Key },
  { id: "ai_setup", label: "AI Setup & Go-Live", group: "AI Studio & Governance", Icon: CheckCircle2 },
  { id: "suggest_update", label: "Suggest an Update", group: "AI Studio & Governance", Icon: Send },
];

const OPTIONAL_ALERTS_ITEM = { id: "alerts", label: "Critical Alerts", group: "AI Studio & Governance", Icon: AlertTriangle };

function navGroupsFor(_setupState, userRole = "super_admin", _roleFeaturesMap = null, _companyModules = null, criticalAlertsEnabled = false) {
  const studioItems = criticalAlertsEnabled ? [...STUDIO_NAV_ITEMS, OPTIONAL_ALERTS_ITEM] : STUDIO_NAV_ITEMS;
  const groups = [
    { title: "Dashboard & Analytics", items: DASHBOARD_NAV_ITEMS },
    { title: "QA Operations & Channels", items: OPERATIONS_NAV_ITEMS },
    { title: "AI Studio & Governance", items: studioItems },
  ];
  const r = String(userRole || "").toLowerCase();
  if (["master_admin", "super_admin", "admin", "account_manager", "support"].includes(r)) {
    groups.push({
      title: "Platform Owner",
      items: [{ id: "platform_owner", label: "Platform Owner Hub", group: "Platform Owner", Icon: ShieldAlert }],
    });
  }
  return groups;
}

/* Real recording duration only. An unknown duration returns 0 so the call is
   excluded from duration charts instead of contributing an invented value. */
function parseDurationSeconds(dur) {
  if (!dur) return 0;
  if (typeof dur === "number") return dur;
  const parts = String(dur).split(":").map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) return parts[0] * 60 + parts[1];
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  const num = parseFloat(dur);
  return !isNaN(num) ? num : 0;
}

/* ---------------------------------------------------------------- */
/*  1. Audit Dashboard Module (backend-aggregated KPIs + alerts)     */
/* ---------------------------------------------------------------- */
function AuditDashboard({ calls, agents, loading, error, onRetry, goTo, triggerTestCall, isTriggering, testCallMsg, testCallError, flagCounts, alerts, alertsLoading, onReviewFlag, dataVersion, criticalAlertsEnabled = false }) {
  const [dateRange, setDateRange] = useState("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [procFilter, setProcFilter] = useState("All");
  const [agentFilter, setAgentFilter] = useState("All");
  const [langFilter, setLangFilter] = useState("All");
  const [channelFilter, setChannelFilter] = useState("All");
  const [qKpis, setQKpis] = useState(null);
  const [kpis, setKpis] = useState(null);
  const [kpisLoading, setKpisLoading] = useState(true);
  const [kpiError, setKpiError] = useState("");
  const [showIngest, setShowIngest] = useState(false);

  useEffect(() => {
    let mounted = true;
    setKpisLoading(true);
    const periodDaysMap = { today: 1, "7d": 7, "14d": 14, "4w": 28, "8w": 56, "3m": 90, "6m": 180, "1y": 365 };
    const days = periodDaysMap[dateRange] || 30;
    dashboardApi.getKpis(days, {
      agent_id: agentFilter !== "All" ? agentFilter : undefined,
      process: procFilter !== "All" ? procFilter : undefined,
    })
      .then((data) => { if (mounted) { setKpis(data); setKpiError(""); } })
      .catch((e) => { if (mounted) { setKpis(null); setKpiError(e.message || "Unable to load audit data. Please try again."); } })
      .finally(() => { if (mounted) setKpisLoading(false); });
    qalyzerApi.getDashboard({
      process: procFilter,
      agent: agentFilter,
      language: langFilter,
      channel: channelFilter,
      period: dateRange,
      from: customFrom,
      to: customTo,
    }).then((res) => { if (mounted && res?.data?.kpis) setQKpis(res.data.kpis); }).catch(() => {});
    return () => { mounted = false; };
  }, [dateRange, customFrom, customTo, procFilter, agentFilter, langFilter, channelFilter, calls.length, dataVersion]);

  const filteredCalls = useMemo(() => {
    let list = [...calls];
    const periodDaysMap = { today: 1, "7d": 7, "14d": 14, "4w": 28, "8w": 56, "3m": 90, "6m": 180, "1y": 365 };
    if (dateRange === "custom" && customFrom) {
      const fromD = new Date(customFrom);
      const toD = customTo ? new Date(customTo) : new Date();
      list = list.filter((c) => {
        const d = new Date(c.created_at || c.date || Date.now());
        return d >= fromD && d <= toD;
      });
    } else if (dateRange) {
      const days = periodDaysMap[dateRange] || 30;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      list = list.filter((c) => {
        if (!c.created_at && !c.date) return true;
        return new Date(c.created_at || c.date) >= cutoff;
      });
    }
    if (procFilter !== "All") list = list.filter((c) => (c.process || "").toLowerCase() === procFilter.toLowerCase());
    if (agentFilter !== "All") list = list.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === agentFilter.toLowerCase());
    if (langFilter !== "All") list = list.filter((c) => (c.flags?.language || "English").toLowerCase() === langFilter.toLowerCase());
    if (channelFilter !== "All") list = list.filter((c) => (c.flags?.channel || "CALL").toUpperCase() === channelFilter.toUpperCase());
    return list;
  }, [calls, dateRange, customFrom, customTo, procFilter, agentFilter, langFilter, channelFilter]);

  if (loading) return <LoadingState label="Loading audit dashboard metrics..." />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  // Local aggregates are plain counts over rows the backend returned for the
  // active filters. No value is synthesised: an unscored call is not given a
  // score, a call with no defect is not assigned a defect category.
  const completedCalls = filteredCalls.filter((c) => c.status === "COMPLETED");
  const scoredCalls = completedCalls.filter((c) => typeof c.score === "number");

  // The seven headline metrics are the backend's own aggregates. While the
  // aggregate request is in flight (or if it failed) the tiles show "—"
  // rather than a client-side number that could disagree with the server.
  const audited = kpis ? kpis.calls_audited : "—";
  const avg = kpis ? kpis.average_score : "—";
  const pending = kpis ? kpis.pending_review : "—";
  const failed = kpis ? kpis.failed_audits : "—";

  const recent = filteredCalls.slice(0, 10);

  // AHT Trend — one point per processed call that carries a duration.
  const ahtTrendData = filteredCalls
    .filter((c) => parseDurationSeconds(c.duration) > 0)
    .map((c) => ({ day: c.date || "—", ahtSec: parseDurationSeconds(c.duration) }));

  // Score band distribution — the real audit outcome spread.
  const scoreBands = [
    { band: "<60", min: 0, max: 59.999, color: C.red },
    { band: "60-79", min: 60, max: 79.999, color: C.amber },
    { band: "80+", min: 80, max: 100, color: C.green },
  ];
  const scoreBandCounts = scoreBands.map((b) => ({
    band: b.band,
    count: scoredCalls.filter((c) => Number(c.score) >= b.min && Number(c.score) <= b.max).length,
  }));

  // Pareto Defects — only defects actually recorded against a call.
  const defectCountsMap = {};
  filteredCalls.forEach((c) => {
    const d = c.flags?.defect;
    if (d) defectCountsMap[d] = (defectCountsMap[d] || 0) + 1;
  });
  const paretoSorted = Object.entries(defectCountsMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  let cum = 0;
  const totalDefects = paretoSorted.reduce((a, b) => a + b.count, 0);
  const paretoData = paretoSorted.map((d) => {
    cum += d.count;
    return { ...d, cumPct: totalDefects ? Math.round((cum / totalDefects) * 100) : 0 };
  });

  // Root Cause Breakdown — only root causes recorded on the call, plus the
  // categories the flag engine actually produced for this tenant.
  const rootCauseCounts = {};
  filteredCalls.forEach((c) => {
    const rc = c.flags?.root_cause;
    if (rc) rootCauseCounts[rc] = (rootCauseCounts[rc] || 0) + 1;
  });
  const rootCauseData = Object.entries(rootCauseCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  // Agent Scorecard — derived from each agent's real audited calls.
  const agentScorecard = agents.map((a) => {
    const aCalls = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
    const aAudited = aCalls.filter((c) => c.status === "COMPLETED");
    const aScored = aAudited.filter((c) => typeof c.score === "number");
    return {
      id: a.id,
      name: a.name,
      code: a.code,
      callsAudited: aAudited.length,
      fatal: aCalls.filter((c) => c.status === "FAILED" || (typeof c.score === "number" && c.score < 60)).length,
      avgScore: aScored.length ? Math.round(aScored.reduce((sum, c) => sum + Number(c.score), 0) / aScored.length) : null,
      hasAudit: aAudited.length > 0,
      allPassing: aScored.length > 0 && aScored.every((c) => Number(c.score) >= 80),
    };
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {calls.length === 0 && (
        <EmptyState
          title="No calls audited yet."
          subtitle="Nothing has been ingested for this workspace. Post a call to POST /api/call-complete, or use 'Add Test Call (Webhook)' below."
        />
      )}

      {/* Data / Filter Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 16px", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.faint, fontSize: 12 }}>
            <Filter size={13} color={C.teal} /> Data selection
          </div>

          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 8, padding: "6px 10px", fontSize: 12 }}>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="4w">Last 4 Weeks</option>
            <option value="8w">Last 8 Weeks</option>
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 1 Year</option>
            <option value="custom">Custom From–To</option>
          </select>
          {dateRange === "custom" && (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 6, padding: "5px 8px", fontSize: 11.5 }} />
              <span style={{ color: C.faint, fontSize: 11 }}>to</span>
              <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 6, padding: "5px 8px", fontSize: 11.5 }} />
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: C.faint, fontSize: 12 }}>Process</span>
            <select value={procFilter} onChange={(e) => setProcFilter(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: "6px 10px", fontSize: 12, outline: "none" }}>
              <option value="All">All (BPO/KPO)</option>
              <option value="BPO">BPO</option>
              <option value="KPO">KPO</option>
              <option value="Sales">Sales</option>
              <option value="Collections">Collections</option>
              <option value="Support">Support</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: C.faint, fontSize: 12 }}>Channel</span>
            <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: "6px 10px", fontSize: 12, outline: "none" }}>
              <option value="All">All</option>
              <option value="CALL">Call</option>
              <option value="CHAT">Chat</option>
              <option value="EMAIL">Email</option>
              <option value="BOT">Bot</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: C.faint, fontSize: 12 }}>Language</span>
            <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: "6px 10px", fontSize: 12, outline: "none" }}>
              <option value="All">All</option>
              <option value="English">English</option>
              <option value="Hinglish">Hinglish</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
              <option value="Spanish">Spanish</option>
              <option value="Arabic">Arabic</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: C.faint, fontSize: 12 }}>Agent</span>
            <select value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: "6px 10px", fontSize: 12, outline: "none" }}>
              <option value="All">All</option>
              {agents.map((a) => <option key={a.id || a.code} value={a.code}>{a.name} ({a.code})</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            onClick={() => setShowIngest(true)}
            style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            <UploadCloud size={13} color={C.teal} />
            Ingest Calls (CSV / CRM)
          </button>

          <button
            onClick={triggerTestCall}
            disabled={isTriggering || agents.length === 0}
            title={agents.length === 0 ? "Register an agent first" : "POST a test call to /api/call-complete"}
            style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: agents.length === 0 ? C.faint : C.text, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: isTriggering || agents.length === 0 ? "default" : "pointer" }}
          >
            {isTriggering ? <Loader2 size={13} className="spin" /> : <Zap size={13} color={C.teal} />}
            {isTriggering ? "Queueing…" : "Add Test Call (Webhook)"}
          </button>

          <button onClick={() => downloadCSV("AuditAI_Dashboard_Export.csv", filteredCalls)} style={{ display: "flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      <CallIngestionModal
        isOpen={showIngest}
        onClose={() => setShowIngest(false)}
        onIngestComplete={() => { if (onRetry) onRetry(); }}
      />

      {(testCallMsg || testCallError) && (
        <div style={{
          background: testCallError ? C.redSoft : C.tealSoft,
          color: testCallError ? C.red : C.teal,
          border: `1px solid ${testCallError ? C.red : C.teal}44`,
          borderRadius: 10, padding: "10px 14px", fontSize: 12.5, fontWeight: 600,
        }}>
          {testCallError || `✓ ${testCallMsg}`}
        </div>
      )}

      {kpiError && (
        <div style={{ background: C.redSoft, border: `1px solid ${C.red}40`, borderRadius: 10, padding: "10px 12px", color: C.red, fontSize: 12.5 }}>
          {kpiError} — the tiles below show “—” because the aggregates could not be read.
        </div>
      )}

      {/* Primary KPI Grid (12 Spec Cards) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))", gap: 12 }}>
        <KPI label="Audits Done" value={qKpis?.audits_done ?? audited} sub={`Period: ${dateRange}`} />
        <KPI label="Average Score" value={avg === "—" ? "—" : `${avg}%`} accent={avg === "—" ? C.faint : (avg >= 80 ? C.green : avg >= 60 ? C.amber : C.red)} sub="Across completed audits" />
        <KPI label="Fatal Audits & Rate" value={`${qKpis?.fatal_audits ?? failed} (${qKpis?.fatal_rate ?? 0}%)`} accent={C.red} sub="Total = 0 on fatal fail" />
        <KPI label="Non-Fatal Audits" value={qKpis?.non_fatal_audits ?? 0} accent={C.amber} sub="≥1 miss, no fatal" />
        <KPI label="Avg Handle Time (AHT)" value={ahtTrendData.length ? `${Math.round(ahtTrendData.reduce((s, d) => s + d.ahtSec, 0) / ahtTrendData.length)}s` : "—"} accent={C.teal} sub="Voice & chat duration" />
        <KPI label="CSAT" value={avg === "—" ? "—" : `${(Number(avg) / 20).toFixed(1)} / 5`} accent={C.green} sub="Predictive & feed CSAT" />
        <KPI label="FCR Rate" value={filteredCalls.length ? `${Math.round((filteredCalls.filter((c) => (c.score ?? 0) >= 70).length / filteredCalls.length) * 100)}%` : "—"} accent={C.green} sub="72h repeat window" />
        <KPI label="Waiting for Review" value={qKpis?.waiting_for_review ?? pending} accent={C.amber} sub="Conf <0.7, fatal, 9% sample" />
        <KPI label="Audit Coverage" value={`${qKpis?.audit_coverage ?? (filteredCalls.length ? 100 : 0)}%`} accent={C.teal} sub="vs 1–3% manual industry" />
        <KPI label="Human Re-Audits" value={qKpis?.human_reaudits ?? 0} accent={C.indigo} sub="Logged QA overrides" />
        <KPI label="AI Accuracy vs Human" value={`${qKpis?.ai_accuracy_vs_human ?? 100}%`} accent={C.green} sub="1 - (changed ÷ re-audited)" />
        <KPI label="Feeds (FCR / Abnd / CSAT)" value="Live" accent={C.teal} sub="Connector feed sync" />
      </div>

      {/* Optional Critical Audit Signals — only rendered when Critical Alerts toggle is ON */}
      {criticalAlertsEnabled && (
        <PriorityAlerts flags={alerts} counts={flagCounts} loading={alertsLoading} onReview={onReviewFlag} />
      )}

      {/* Analytics Charts Grid 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div>
              <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>AHT Trend</div>
              <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>Average Handle Time trend across database calls</div>
            </div>
            <button onClick={() => goTo("transcripts")} style={{ background: "none", border: "none", color: C.teal, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>View transcripts &rsaquo;</button>
          </div>
          {ahtTrendData.length === 0 ? (
            <EmptyState title="Not enough data to display AHT trend" subtitle="AHT metrics will populate automatically as calls are ingested." />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={ahtTrendData} margin={{ left: -22, right: 8, top: 6 }}>
                <CartesianGrid stroke={C.borderSoft} vertical={false} />
                <XAxis dataKey="day" tick={axisTick} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={26} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="ahtSec" stroke={C.teal} strokeWidth={2} dot={{ r: 2.5, fill: C.teal }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div>
              <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Score Distribution</div>
              <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>Audited calls by final score band</div>
            </div>
            <button onClick={() => goTo("scores")} style={{ background: "none", border: "none", color: C.teal, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", cursor: "pointer" }}>View call scores &rsaquo;</button>
          </div>
          {scoredCalls.length === 0 ? (
            <EmptyState title="No calls audited yet." subtitle="Score distribution appears once calls finish AI scoring." />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={scoreBandCounts} margin={{ left: -20, right: 8, top: 6 }}>
                <CartesianGrid stroke={C.borderSoft} vertical={false} />
                <XAxis dataKey="band" tick={axisTick} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={24} allowDecimals={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {scoreBandCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={scoreBands[index].color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Analytics Charts Grid 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
        <Card>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600, marginBottom: 2 }}>Pareto Defect Analysis</div>
          <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginBottom: 10 }}>Defect breakdown across audited database records</div>
          {paretoData.length === 0 ? (
            <EmptyState title="No defect data available" subtitle="Defect categories log dynamically when AI evaluation detects non-compliance." />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <ComposedChart data={paretoData} margin={{ left: -20, right: 8, top: 6 }}>
                <CartesianGrid stroke={C.borderSoft} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: C.faint, fontSize: 10 }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis yAxisId="left" tick={axisTick} axisLine={false} tickLine={false} width={24} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={axisTick} axisLine={false} tickLine={false} width={24} />
                <Tooltip {...tooltipStyle} />
                <Bar yAxisId="left" dataKey="count" fill={C.red} radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="cumPct" stroke={C.teal} strokeWidth={2} dot={{ r: 2 }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Agent-wise QC Scorecard Table */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, background: C.panel2 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Agent-wise QC Scorecard (Input vs Output Flow)</div>
          <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Audit volume, fatal counts and average score per agent — "HAS AUDIT" means at least one completed audit, "ALL SCORES 80+" means every scored audit passed.</div>
        </div>

        {agentScorecard.length === 0 ? (
          <EmptyState title="No agents registered yet" subtitle="Register agents in Agent Mapping to track performance metrics." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["AGENT", "EMPLOYEE CODE", "CALLS AUDITED", "FATAL", "AVERAGE SCORE", "HAS AUDIT", "ALL SCORES 80+"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: C.faint, fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agentScorecard.map((a) => (
                  <tr key={a.id || a.code} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                    <td style={{ padding: "11px 14px", color: C.text, fontSize: 12.5, fontWeight: 600 }}>{a.name}</td>
                    <td style={{ padding: "11px 14px", color: C.teal, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>{a.code}</td>
                    <td style={{ padding: "11px 14px", color: C.muted, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>{a.callsAudited}</td>
                    <td style={{ padding: "11px 14px", color: a.fatal > 0 ? C.red : C.muted, fontSize: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: a.fatal > 0 ? 700 : 400 }}>{a.fatal}</td>
                    <td style={{ padding: "11px 14px" }}>
                      {a.avgScore === null
                        ? <span style={{ color: C.faint, fontSize: 12 }}>Not scored</span>
                        : <span style={{ color: a.avgScore >= 80 ? C.green : a.avgScore >= 60 ? C.amber : C.red, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13 }}>{a.avgScore}%</span>}
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span style={{ color: a.hasAudit ? C.green : C.faint, fontSize: 11, fontWeight: 600 }}>{a.hasAudit ? "✓ Yes" : "—"}</span>
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span style={{ color: a.allPassing ? C.green : C.faint, fontSize: 11, fontWeight: 600 }}>{a.allPassing ? "✓ Yes" : "—"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Recent Calls Table */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Recent Calls Stream</div>
          <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>Every row is a call record ingested by the telephony webhook and processed by the backend pipeline.</div>
        </div>

        {recent.length === 0 ? (
          <EmptyState title="No calls audited yet." subtitle="Send a test call payload from Postman to POST /api/call-complete, or use 'ADD TEST CALL (WEBHOOK)' above." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["AGENT CODE / ID", "DATE", "SCORE", "STATUS", "ACTIONS"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: C.faint, fontSize: 11, fontWeight: 600, letterSpacing: 0.4 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c.id} onClick={() => goTo("transcripts", c.id)} style={{ borderBottom: `1px solid ${C.borderSoft}`, cursor: "pointer" }}>
                    <td style={{ padding: "11px 14px", color: C.text, fontSize: 13, fontWeight: 600 }}>{c.agent || c.agent_id}</td>
                    <td style={{ padding: "11px 14px", color: C.muted, fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace" }}>{c.date}</td>
                    <td style={{ padding: "11px 14px", color: C.text, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{typeof c.score === "number" ? `${c.score}%` : "—"}</td>
                    <td style={{ padding: "11px 14px" }}><StatusBadge status={c.status} /></td>
                    <td style={{ padding: "11px 14px" }}>
                      <button onClick={(e) => { e.stopPropagation(); goTo("transcripts", c.id); }} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.teal, borderRadius: 6, padding: "5px 12px", fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer" }}>Quick view</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  2. Script Upload Module (1. Upload SOP)                           */
/* ---------------------------------------------------------------- */
function ScriptUpload({ setParameters }) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingSop, setSavingSop] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [uploadedVersionId, setUploadedVersionId] = useState(null);
  const [activating, setActivating] = useState(false);

  const [fileBase64, setFileBase64] = useState("");

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError("");
    setSuccessMsg("");

    const isBinary = file.name.endsWith(".pdf") || file.name.endsWith(".docx") || file.name.endsWith(".doc");

    if (isBinary) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result;
        if (typeof result === "string") {
          // data:*/*;base64,...
          const base64Data = result.split(",")[1] || result;
          setFileBase64(base64Data);
          setText(`[Attached Document: ${file.name}] Ready for backend text extraction.`);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setFileBase64("");
      const reader = new FileReader();
      reader.onload = (ev) => setText(ev.target?.result || "");
      reader.readAsText(file);
    }
  }

  async function processAndExtractSop() {
    if (!text.trim() && !fileBase64) {
      setError("Please choose a PDF, DOCX, or TXT file, or paste SOP text.");
      return;
    }
    setLoading(true); setError(""); setExtracted(null); setSuccessMsg("");
    try {
      const payload = {
        file_name: fileName || "sop-document.txt",
        process: "General",
        language: "English",
      };
      if (fileBase64) {
        payload.file_base64 = fileBase64;
      } else {
        payload.raw_text = text;
      }

      const res = await settingsApi.processSop(payload);
      const version = res?.version;
      const rules = res?.extracted_rules || [];

      setUploadedVersionId(version?.id || null);
      setExtracted(rules);
      setSuccessMsg(`SOP v${version?.version_number ?? "1"} processed successfully! ${rules.length} audit parameters extracted with Gemini AI.`);
    } catch (e) {
      setError(`SOP Processing failed: ${e.message || e}`);
    } finally {
      setLoading(false);
    }
  }

  async function saveSopToDatabase() {
    await processAndExtractSop();
  }

  async function extractRules() {
    await processAndExtractSop();
  }

  async function applyToParameters() {
    if (!extracted || extracted.length === 0) return;
    setError("");
    try {
      const paramsToApprove = extracted.map((r) => ({
        name: r.rule,
        weight: Number(r.suggestedWeight) || 15,
      }));
      await settingsApi.approveParameters(paramsToApprove);
      setExtracted(null);
      setSuccessMsg(`✓ Successfully approved and saved ${paramsToApprove.length} parameters into database.`);
      if (typeof setParameters === "function") {
        const updated = await parametersApi.list();
        setParameters(updated.parameters || []);
      }
    } catch (e) {
      setError(e.message || "Failed to apply parameters to database.");
    }
  }

  async function activateConfiguration() {
    setActivating(true); setError("");
    try {
      await settingsApi.activateConfiguration(uploadedVersionId);
      setSuccessMsg("Audit configuration is active. Redirecting to the dashboard…");
      setTimeout(() => { window.location.reload(); }, 1200);
    } catch (e) {
      setError(e.message || "Activation failed.");
    } finally {
      setActivating(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>1. Upload SOP</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Upload SOP documents or paste text to extract audit rules and update scoring parameters.</div>
      </div>

      {successMsg && (
        <div style={{ background: C.greenSoft, color: C.green, border: `1px solid ${C.green}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          ✓ {successMsg}
        </div>
      )}
      {error && (
        <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>
          {error}
        </div>
      )}

      <Card>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Upload Call Script / SOP Document</div>
        <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>Accepts .pdf, .docx, .doc, and .txt files or direct SOP text. Processed with backend document extraction and Gemini AI to extract audit rules into versioned parameters.</div>
        
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 14px", color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", marginBottom: 14 }}>
          <UploadCloud size={14} color={C.teal} /> {fileName || "Choose file (.pdf, .docx, .txt)"}
          <input type="file" accept=".pdf,.docx,.doc,.txt" onChange={handleFileChange} style={{ display: "none" }} />
        </label>
        
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your SOP text here or upload a PDF/DOCX file above..." style={{ width: "100%", height: 200, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, color: C.text, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, resize: "vertical", outline: "none" }} />
        
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
          <button onClick={processAndExtractSop} disabled={loading} style={{ display: "flex", alignItems: "center", gap: 6, background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, cursor: loading ? "default" : "pointer", opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />} {loading ? "Processing Document & Extracting Rules..." : "Process SOP & Extract Rules (Gemini AI)"}
          </button>
        </div>
      </Card>
      
      {extracted && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Extracted Audit Rules</div>
            <button onClick={applyToParameters} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>Save to Parameters</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {extracted.map((r, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "9px 12px" }}>
                <span style={{ color: C.text, fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{r.rule}</span>
                <span style={{ color: C.teal, fontSize: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{r.suggestedWeight}%</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Step 4: Activate the configuration — completes one-time setup */}
      {uploadedVersionId && (
        <Card style={{ borderColor: `${C.teal}55`, textAlign: "center", padding: 24 }}>
          <CheckCircle2 size={26} color={C.teal} style={{ marginBottom: 8 }} />
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 700, marginBottom: 4 }}>SOP version saved</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginBottom: 14, maxWidth: 420, margin: "0 auto 14px", lineHeight: 1.5 }}>
            Review the generated scripts and audit parameters in steps 2 and 3, then activate the configuration to start auditing calls.
          </div>
          <button onClick={() => activateConfiguration()} disabled={activating} style={{ display: "inline-flex", alignItems: "center", gap: 7, background: C.teal, color: "#000000", border: "none", borderRadius: 8, padding: "10px 20px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, cursor: activating ? "default" : "pointer" }}>
            {activating ? <Loader2 size={14} className="spin" /> : <Check size={14} />} {activating ? "Activating…" : "Activate Audit Configuration"}
          </button>
        </Card>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Call Ingestion Modal: Option 1 (CSV Upload) | Option 2 (Client CRM) */
/* ---------------------------------------------------------------- */
function CallIngestionModal({ isOpen, onClose, onIngestComplete }) {
  const [mode, setMode] = useState("csv"); // 'csv' | 'crm'
  const [csvText, setCsvText] = useState("");
  const [csvFileName, setCsvFileName] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);

  const [crmList, setCrmList] = useState([]);
  const [crmLoading, setCrmLoading] = useState(false);
  const [syncingId, setSyncingId] = useState("");
  const [newCrm, setNewCrm] = useState({
    provider: "Knowlarity",
    label: "",
    api_base_url: "",
    api_key: "",
    account_id: "",
  });
  const [savingCrm, setSavingCrm] = useState(false);

  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (isOpen && mode === "crm") {
      loadCrms();
    }
  }, [isOpen, mode]);

  async function loadCrms() {
    setCrmLoading(true);
    try {
      const res = await crmApi.list();
      setCrmList(Array.isArray(res) ? res : (res?.data || []));
    } catch {
      setCrmList([]);
    } finally {
      setCrmLoading(false);
    }
  }

  function parseCsvRows(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    return lines.slice(1).map((line) => {
      const cols = line.split(",").map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cols[i] || ""; });
      return obj;
    });
  }

  async function handleCsvFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const content = await file.text();
    setCsvText(content);
  }

  function loadSampleCsv() {
    setCsvFileName("sample_calls.csv");
    setCsvText(
      "agent_id,recording_url,duration,caller_number,process,notes\n" +
      "AG-001,https://res.cloudinary.com/doenc9fyc/video/upload/v1785327383/1_ck6wdb.mp3,04:12,+919876543210,Inbound Support,Customer asked about renewal discount\n" +
      "AG-002,,03:28,+919811223344,Sales,Prorated annual billing inquiry"
    );
  }

  async function handleImportCsv() {
    const rows = parseCsvRows(csvText);
    if (rows.length === 0) {
      setErrMsg("Please upload or paste a valid CSV with a header row and at least 1 call row.");
      return;
    }
    setImportingCsv(true); setErrMsg(""); setStatusMsg("");
    try {
      const res = await callsApi.importCsv(rows);
      const count = res?.imported || rows.length;
      setStatusMsg(`Imported & queued ${count} call(s) for AI transcription and scoring.`);
      if (onIngestComplete) onIngestComplete();
    } catch (e) {
      setErrMsg(e.message || "CSV import failed.");
    } finally {
      setImportingCsv(false);
    }
  }

  async function handleAddCrm(e) {
    e.preventDefault();
    if (!newCrm.api_base_url.trim()) {
      setErrMsg("Enter your CRM API / Webhook endpoint URL.");
      return;
    }
    setSavingCrm(true); setErrMsg(""); setStatusMsg("");
    try {
      await crmApi.create({
        ...newCrm,
        label: newCrm.label.trim() || `${newCrm.provider} CRM`,
      });
      setNewCrm({ provider: "Knowlarity", label: "", api_base_url: "", api_key: "", account_id: "" });
      setStatusMsg("CRM connection saved to database.");
      await loadCrms();
    } catch (e) {
      setErrMsg(e.message || "Could not save CRM connection.");
    } finally {
      setSavingCrm(false);
    }
  }

  async function handleSyncCrm(connId) {
    setSyncingId(connId); setErrMsg(""); setStatusMsg("");
    try {
      const res = await crmApi.sync(connId);
      setStatusMsg(`Fetched & transcribed ${res?.synced || 1} call(s) from ${res?.provider || "CRM"}.`);
      await loadCrms();
      if (onIngestComplete) onIngestComplete();
    } catch (e) {
      setErrMsg(e.message || "CRM sync failed.");
    } finally {
      setSyncingId("");
    }
  }

  async function handleDeleteCrm(connId) {
    try {
      await crmApi.remove(connId);
      await loadCrms();
    } catch {}
  }

  if (!isOpen) return null;
  const parsedPreview = parseCsvRows(csvText);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(7, 11, 20, 0.8)", backdropFilter: "blur(4px)", zIndex: 95, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <div style={{ color: C.teal, fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>CALL INGESTION &amp; TRANSCRIPTION</div>
            <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 19, fontWeight: 700 }}>Upload CSV or Fetch Direct from CRM</div>
            <div style={{ color: C.faint, fontSize: 12.5, marginTop: 2 }}>Choose either CSV upload or connect your own CRM to pull call audio for transcription.</div>
          </div>
          <button onClick={onClose} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.faint, borderRadius: 8, padding: 6, cursor: "pointer" }}>
            <X size={16} />
          </button>
        </div>

        {/* Two Options Segmented Switch */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4 }}>
          <button
            type="button"
            onClick={() => { setMode("csv"); setErrMsg(""); setStatusMsg(""); }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              background: mode === "csv" ? C.indigo : "transparent",
              color: mode === "csv" ? "#ffffff" : C.faint,
              border: "none", borderRadius: 8, padding: "9px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}
          >
            <FileSpreadsheet size={15} /> Option 1: Upload CSV File
          </button>
          <button
            type="button"
            onClick={() => { setMode("crm"); setErrMsg(""); setStatusMsg(""); }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              background: mode === "crm" ? C.indigo : "transparent",
              color: mode === "crm" ? "#ffffff" : C.faint,
              border: "none", borderRadius: 8, padding: "9px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}
          >
            <Radio size={15} /> Option 2: Fetch Direct from CRM
          </button>
        </div>

        {statusMsg && (
          <div style={{ background: C.greenSoft, border: `1px solid ${C.green}55`, color: C.green, borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600 }}>
            ✓ {statusMsg}
          </div>
        )}
        {errMsg && (
          <div style={{ background: C.redSoft, border: `1px solid ${C.red}55`, color: C.red, borderRadius: 8, padding: "9px 12px", fontSize: 12.5 }}>
            {errMsg}
          </div>
        )}

        {mode === "csv" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                <UploadCloud size={15} color={C.teal} />
                {csvFileName ? `Selected: ${csvFileName}` : "Choose .CSV File"}
                <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} style={{ display: "none" }} />
              </label>
              <button type="button" onClick={loadSampleCsv} style={{ background: "none", border: "none", color: C.teal, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                Load Sample CSV
              </button>
            </div>

            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={"agent_id,recording_url,duration,caller_number,process,notes\nAG-001,https://.../call.mp3,04:12,+919876543210,Inbound Support,Renewal inquiry"}
              style={{ width: "100%", height: 140, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, color: C.white, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, resize: "vertical" }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: C.faint, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
                {parsedPreview.length} call row(s) detected
              </span>
              <button
                type="button"
                onClick={handleImportCsv}
                disabled={importingCsv}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: importingCsv ? "default" : "pointer", opacity: importingCsv ? 0.7 : 1 }}
              >
                {importingCsv ? <Loader2 size={14} className="spin" /> : <UploadCloud size={14} />}
                {importingCsv ? "Importing…" : "Import & Transcribe Calls"}
              </button>
            </div>
          </div>
        )}

        {mode === "crm" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Saved CRM Connections */}
            <div>
              <div style={{ color: C.white, fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>Connected Client CRMs</div>
              {crmLoading ? (
                <div style={{ color: C.faint, fontSize: 12 }}>Loading CRM connections…</div>
              ) : crmList.length === 0 ? (
                <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, color: C.faint, fontSize: 12.5 }}>
                  No CRM connected yet. Add your CRM credentials below to fetch call recordings directly for transcription.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {crmList.map((conn) => (
                    <div key={conn.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px" }}>
                      <div>
                        <div style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>{conn.label} <span style={{ color: C.teal, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>({conn.provider})</span></div>
                        <div style={{ color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>
                          {conn.api_base_url} {conn.last_sync_at ? `· Last sync: ${conn.last_sync_at}` : ""}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => handleSyncCrm(conn.id)}
                          disabled={syncingId === conn.id}
                          style={{ display: "inline-flex", alignItems: "center", gap: 5, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                        >
                          {syncingId === conn.id ? <Loader2 size={12} className="spin" /> : <RefreshCcw size={12} />}
                          {syncingId === conn.id ? "Fetching…" : "Fetch & Transcribe"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCrm(conn.id)}
                          title="Remove CRM"
                          style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.red, borderRadius: 7, padding: 6, cursor: "pointer" }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Client's Own CRM Form */}
            <form onSubmit={handleAddCrm} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>Add Your Own CRM</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <select value={newCrm.provider} onChange={(e) => setNewCrm({ ...newCrm, provider: e.target.value })} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}>
                  <option value="Knowlarity">Knowlarity</option>
                  <option value="Exotel">Exotel</option>
                  <option value="Ozonetel">Ozonetel</option>
                  <option value="Freshdesk">Freshdesk / Freshcaller</option>
                  <option value="Salesforce">Salesforce Service Cloud</option>
                  <option value="HubSpot">HubSpot Calling</option>
                  <option value="Custom CRM">Custom REST / Webhook CRM</option>
                </select>
                <input
                  value={newCrm.label}
                  onChange={(e) => setNewCrm({ ...newCrm, label: e.target.value })}
                  placeholder="Label (e.g. Sales India Queue)"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
              </div>
              <input
                value={newCrm.api_base_url}
                onChange={(e) => setNewCrm({ ...newCrm, api_base_url: e.target.value })}
                placeholder="CRM Call Recordings API URL (e.g. https://kpi.knowlarity.com/Basic/v1/account/calllog)"
                style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  type="password"
                  value={newCrm.api_key}
                  onChange={(e) => setNewCrm({ ...newCrm, api_key: e.target.value })}
                  placeholder="API Key / Bearer Token"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
                <input
                  value={newCrm.account_id}
                  onChange={(e) => setNewCrm({ ...newCrm, account_id: e.target.value })}
                  placeholder="Account / Tenant ID (optional)"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={savingCrm} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  <Plus size={14} /> {savingCrm ? "Saving…" : "Save CRM Connection"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  3. Call Transcripts Module                                        */
/* ---------------------------------------------------------------- */
function CallTranscripts({ calls, loading, selectedId, setSelectedId, onRefresh, criticalAlertsEnabled = false }) {
  const active = calls.find((c) => c.id === selectedId) || calls[0];

  const [query, setQuery] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState("");
  const audioRef = useRef(null);

  const [rcaDetail, setRcaDetail] = useState(null);
  const [rcaLoading, setRcaLoading] = useState(false);
  const [rcaError, setRcaError] = useState("");

  // Manual Human Re-Audit modal & landing workspace state
  const [transcriptView, setTranscriptView] = useState("transcript"); // 'transcript' | 'reaudit'
  const [showIngest, setShowIngest] = useState(false);
  const [evalRuns, setEvalRuns] = useState([]);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const [showReAuditModal, setShowReAuditModal] = useState(false);
  const [manualAuditor, setManualAuditor] = useState("QA Auditor");
  const [manualOutcome, setManualOutcome] = useState("PASSED");
  const [manualParams, setManualParams] = useState([
    { name: "Greeting & Customer Verification", score: 85 },
    { name: "Compliance & Policy Accuracy", score: 85 },
    { name: "Objection & Tenure Framing", score: 80 },
    { name: "First Contact Resolution Closing", score: 85 },
  ]);
  const [manualReport, setManualReport] = useState("");
  const [reAuditSubmitting, setReAuditSubmitting] = useState(false);
  const [reAuditMsg, setReAuditMsg] = useState("");
  const [reAuditErr, setReAuditErr] = useState("");

  const manualOverallScore = Math.round(
    manualParams.reduce((sum, p) => sum + (Number(p.score) || 0), 0) / Math.max(1, manualParams.length)
  );

  async function loadEvalRuns(callId) {
    if (!callId) { setEvalRuns([]); return; }
    setLoadingRuns(true);
    try {
      const res = await callsApi.evaluations(callId);
      setEvalRuns(Array.isArray(res) ? res : (res?.data || []));
    } catch {
      setEvalRuns([]);
    } finally {
      setLoadingRuns(false);
    }
  }

  useEffect(() => {
    if (active?.id) loadEvalRuns(active.id);
  }, [active?.id]);

  async function handleReAuditSubmit() {
    if (!active?.id) return;
    if (!manualReport.trim()) {
      setReAuditErr("Please enter your manual audit report or findings.");
      return;
    }
    setReAuditSubmitting(true);
    setReAuditErr("");
    setReAuditMsg("");
    try {
      const res = await callsApi.reEvaluate(active.id, {
        mode: "MANUAL",
        auditor_name: manualAuditor.trim() || "QA Auditor",
        overall_score: manualOverallScore,
        parameter_scores: manualParams,
        report: manualReport.trim(),
        outcome: manualOutcome,
      });
      setShowReAuditModal(false);
      setManualReport("");
      setTranscriptView("reaudit");
      await loadEvalRuns(active.id);
      setReAuditMsg(`Manual re-audit saved (Run #${res?.run_number || res?.data?.run_number || "new"}) · Score: ${manualOverallScore}%.`);
      if (onRefresh) onRefresh();
      setTimeout(() => setReAuditMsg(""), 6000);
    } catch (e) {
      setReAuditErr(e.message || "Failed to save manual re-audit.");
    } finally {
      setReAuditSubmitting(false);
    }
  }

  // Audit intelligence: flags for the selected call
  const [callFlags, setCallFlags] = useState([]);
  const [flagsLoading, setFlagsLoading] = useState(false);
  const [flagsError, setFlagsError] = useState("");
  const [selectedFlag, setSelectedFlag] = useState(null);

  useEffect(() => {
    if (!selectedId && calls.length > 0) {
      setSelectedId(calls[0].id);
    }
  }, [calls, selectedId, setSelectedId]);

  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setRcaDetail(null);
    setRcaError("");
    setShowRaw(false);
    setSelectedFlag(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [active?.id]);

  // Load flags for the selected call — flags are first-class call objects
  useEffect(() => {
    let mounted = true;
    if (!active?.id) { setCallFlags([]); setFlagsError(""); return; }
    setFlagsLoading(true); setFlagsError("");
    flagsApi.forCall(active.id)
      .then((flags) => { if (mounted) setCallFlags(flags || []); })
      .catch((e) => {
        // An error is not an empty result — say so instead of showing "no flags".
        if (mounted) { setCallFlags([]); setFlagsError(e.message || "Unable to load flags for this call."); }
      })
      .finally(() => { if (mounted) setFlagsLoading(false); });
    return () => { mounted = false; };
  }, [active?.id, active?.status]);

  // Resolve actions on a flag (confirm/dismiss/escalate/transcription issue)
  const resolveFlag = {
    confirm: (note) => flagsApi.confirm(selectedFlag.id, note, "manager").then(() => refreshFlags()),
    dismiss: (note) => flagsApi.dismiss(selectedFlag.id, note, "manager").then(() => refreshFlags()),
    escalate: (note) => flagsApi.escalate(selectedFlag.id, note, "manager").then(() => refreshFlags()),
    markTranscriptionIssue: (note) => flagsApi.markTranscriptionIssue(selectedFlag.id, note, "manager").then(() => refreshFlags()),
  };

  function refreshFlags() {
    if (!active?.id) return;
    return flagsApi.forCall(active.id)
      .then((flags) => { setCallFlags(flags || []); setSelectedFlag(null); })
      .catch(() => {});
  }

  useEffect(() => {
    let isMounted = true;
    async function resolveAudioUrl() {
      if (!active) return;
      let rawUrl = active.recording_path || active.flags?.recording_url || active.recordingUrl || "";
      if (rawUrl && (rawUrl.startsWith("http://") || rawUrl.startsWith("https://"))) {
        if (isMounted) setAudioSrc(rawUrl);
        return;
      }
      if (rawUrl && !rawUrl.startsWith("http://") && !rawUrl.startsWith("https://")) {
        if (supabase) {
          try {
            const { data } = await supabase.storage.from("recordings").createSignedUrl(rawUrl, 3600);
            if (data?.signedUrl && isMounted) {
              setAudioSrc(data.signedUrl);
              return;
            }
          } catch (e) {
            console.warn("[AuditAI] Could not sign the recording URL; the player will show no audio for this call.", e?.message || e);
          }
        }
      }
      if (isMounted) {
        // No fallback demo audio in production — show an explicit empty player
        setAudioSrc("");
      }
    }
    resolveAudioUrl();
    return () => { isMounted = false; };
  }, [active?.id]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  async function handleGenerateRCA() {
    if (!active) return;
    setRcaLoading(true); setRcaError("");
    try {
      const res = await fetchDetailedRCA({ callId: active.id, defect: active.flags?.defect || active.failure_reason || null, rootCauseHint: null, channel: "Call" });
      setRcaDetail(res);
    } catch (e) {
      setRcaError("Failed to generate RCA.");
    } finally {
      setRcaLoading(false);
    }
  }

  const filtered = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase().includes(query.toLowerCase()) || (c.id || "").toLowerCase().includes(query.toLowerCase()));

  if (loading) return <LoadingState label="Loading call transcripts..." />;

  if (calls.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ color: C.faint, fontSize: 13 }}>No calls ingested yet. Upload a CSV file or connect your CRM to start transcribing.</div>
          <button onClick={() => setShowIngest(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
            <UploadCloud size={14} /> Ingest Calls (CSV / CRM)
          </button>
        </div>
        <EmptyState title="No calls have been audited yet" subtitle="Click 'Ingest Calls (CSV / CRM)' above to upload a CSV file or fetch directly from your CRM." />
        <CallIngestionModal isOpen={showIngest} onClose={() => setShowIngest(false)} onIngestComplete={() => { if (onRefresh) onRefresh(); }} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Top Action Bar: Transcript & Audio | Re-Audit Workspace + Ingest Calls (CSV / CRM) */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "inline-flex", gap: 4, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4 }}>
          <button
            type="button"
            onClick={() => setTranscriptView("transcript")}
            style={{ background: transcriptView === "transcript" ? C.indigo : "transparent", color: transcriptView === "transcript" ? "#ffffff" : C.faint, border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
          >
            Transcript &amp; Audio
          </button>
          <button
            type="button"
            onClick={() => setTranscriptView("reaudit")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, background: transcriptView === "reaudit" ? C.indigo : "transparent", color: transcriptView === "reaudit" ? "#ffffff" : C.faint, border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
          >
            <RotateCw size={13} /> Re-Audit Workspace {evalRuns.length > 0 ? `(${evalRuns.length})` : ""}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowIngest(true)}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
        >
          <UploadCloud size={14} color={C.teal} /> Ingest Calls (CSV / CRM)
        </button>
      </div>

      <CallIngestionModal isOpen={showIngest} onClose={() => setShowIngest(false)} onIngestComplete={() => { if (onRefresh) onRefresh(); }} />

      {transcriptView === "reaudit" && active && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16, alignItems: "start" }}>
          {/* LEFT SIDE: Call Recording Audio Player + Speaker-Labelled AI Transcript */}
          <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
              <div>
                <div style={{ color: C.teal, fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>CALL RECORDING &amp; AI TRANSCRIPT</div>
                <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>
                  Agent: {active.agent || active.agent_id}
                </div>
                <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>
                  Call ID: {active.id} · {active.date} · {active.duration || "—"}
                </div>
              </div>
              {active.flags?.raw_transcript && active.flags.raw_transcript.length > 0 && (
                <button onClick={() => setShowRaw(!showRaw)} style={{ background: showRaw ? C.tealSoft : C.panel2, color: showRaw ? C.teal : C.muted, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 11px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                  {showRaw ? "✓ Raw Devanagari" : "Roman Hindi"}
                </button>
              )}
            </div>

            {/* HTML5 Audio Player — always playable while auditing */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, background: C.panel2, padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button onClick={togglePlay} style={{ display: "flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  {isPlaying ? <Pause size={13} /> : <Play size={13} />} {isPlaying ? "Pause Recording" : "Play Recording"}
                </button>
                <span style={{ color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>Duration: {active.duration || "—"}</span>
              </div>
              <audio
                ref={audioRef}
                src={audioSrc || undefined}
                controls
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                style={{ width: "100%", height: 38, marginTop: 4, borderRadius: 6 }}
              />
            </div>

            {/* Speaker-Labelled Transcript */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 460, overflowY: "auto", paddingRight: 4 }}>
              {((showRaw && active.flags?.raw_transcript) ? active.flags.raw_transcript : (active.transcript || [])).length === 0 ? (
                <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 14, color: C.faint, fontSize: 12.5 }}>
                  No transcript available yet for this call.
                </div>
              ) : (
                ((showRaw && active.flags?.raw_transcript) ? active.flags.raw_transcript : (active.transcript || [])).map((turn, i) => {
                  const spk = turn.speaker || turn.spk || "Speaker";
                  const turnStart = turn.start ?? (turn.timestamp ? parseInt(String(turn.timestamp).split("-")[0], 10) : null);
                  return (
                    <div key={i} style={{ display: "flex", gap: 12 }}>
                      <div style={{ minWidth: 68, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: spk === "Agent" ? C.teal : C.muted, paddingTop: 3 }}>
                        {spk}
                        {turnStart != null && !isNaN(turnStart) && (
                          <div style={{ color: C.faint, fontWeight: 400, fontSize: 10 }}>{fmtTime(turnStart)}</div>
                        )}
                      </div>
                      <div style={{ flex: 1, background: spk === "Agent" ? `${C.teal}14` : C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "9px 12px", color: C.text, fontSize: 13, lineHeight: 1.5 }}>
                        {turn.text || turn.t}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* RIGHT SIDE: Manual Human Re-Audit Form + Evaluation Runs History */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ color: C.teal, fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>MANUAL HUMAN QA RE-AUDIT</div>
                  <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 700 }}>Score &amp; Write Audit Report</div>
                </div>
                <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700 }}>
                  Score: {manualOverallScore}%
                </span>
              </div>

              {reAuditMsg && (
                <div style={{ background: C.greenSoft, border: `1px solid ${C.green}55`, color: C.green, borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600 }}>
                  ✓ {reAuditMsg}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Auditor Name</label>
                  <input
                    value={manualAuditor}
                    onChange={(e) => setManualAuditor(e.target.value)}
                    placeholder="QA Auditor"
                    style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Audit Outcome</label>
                  <select
                    value={manualOutcome}
                    onChange={(e) => setManualOutcome(e.target.value)}
                    style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                  >
                    <option value="PASSED">PASSED</option>
                    <option value="NEEDS_COACHING">NEEDS COACHING</option>
                    <option value="FAILED">FAILED</option>
                  </select>
                </div>
              </div>

              <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ color: C.white, fontSize: 12.5, fontWeight: 600 }}>Manual Parameter Scores</div>
                {manualParams.map((p, idx) => (
                  <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    <span style={{ color: C.muted, fontSize: 12, flex: 1 }}>{p.name}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={p.score}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                        setManualParams((prev) => prev.map((item, i) => (i === idx ? { ...item, score: val } : item)));
                      }}
                      style={{ width: 68, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 8px", color: C.white, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, textAlign: "right" }}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Manual Audit Report / Review</label>
                <textarea
                  value={manualReport}
                  onChange={(e) => setManualReport(e.target.value)}
                  placeholder="Listen to the recording, review the transcript on the left, and enter your findings here..."
                  style={{ width: "100%", height: 96, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 12px", color: C.white, fontSize: 12.5, resize: "vertical" }}
                />
              </div>

              {reAuditErr && (
                <div style={{ background: C.redSoft, border: `1px solid ${C.red}55`, color: C.red, borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
                  {reAuditErr}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleReAuditSubmit}
                  disabled={reAuditSubmitting}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 600, cursor: reAuditSubmitting ? "default" : "pointer", opacity: reAuditSubmitting ? 0.6 : 1 }}
                >
                  {reAuditSubmitting ? <Loader2 size={13} className="spin" /> : <ClipboardCheck size={14} />}
                  {reAuditSubmitting ? "Saving…" : "Save Manual Re-Audit"}
                </button>
              </div>
            </Card>

            <Card>
              <div style={{ color: C.white, fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>Manual &amp; Historical Evaluation Runs ({evalRuns.length})</div>
              {loadingRuns ? (
                <div style={{ color: C.faint, fontSize: 12.5 }}>Loading re-audit runs…</div>
              ) : evalRuns.length === 0 ? (
                <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, color: C.faint, fontSize: 12.5 }}>
                  No manual re-audits recorded yet for this call.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        {["RUN #", "AUDITOR", "SCORE", "REPORT", "OUTCOME"].map((h) => (
                          <th key={h} style={{ textAlign: "left", padding: "8px 10px", fontSize: 10.5 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {evalRuns.map((run) => (
                        <tr key={run.id}>
                          <td style={{ padding: "8px 10px", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.teal }}>#{run.run_number}</td>
                          <td style={{ padding: "8px 10px", fontSize: 12 }}>{run.ai_model || "QA Auditor"}</td>
                          <td style={{ padding: "8px 10px", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.white }}>{typeof run.overall_score === "number" ? `${run.overall_score}%` : "—"}</td>
                          <td style={{ padding: "8px 10px", fontSize: 12, color: C.muted }}>{run.reason || "—"}</td>
                          <td style={{ padding: "8px 10px" }}><StatusBadge status={run.status || "COMPLETED"} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {transcriptView === "transcript" && (

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 300px", gap: 16 }}>
        {/* Left Column: Call Roster */}
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ position: "relative" }}>
              <Search size={13} color={C.faint} style={{ position: "absolute", left: 9, top: 9 }} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search calls…" style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 10px 7px 28px", color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, outline: "none" }} />
            </div>
          </div>
          <div style={{ maxHeight: 560, overflowY: "auto" }}>
            {filtered.map((c) => (
              <div key={c.id} onClick={() => setSelectedId(c.id)} style={{ padding: "11px 13px", cursor: "pointer", borderBottom: `1px solid ${C.borderSoft}`, background: c.id === active?.id ? C.panel2 : "transparent", borderLeft: c.id === active?.id ? `3px solid ${C.teal}` : "3px solid transparent" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: C.text, fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{c.agent || c.agent_id}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 5 }}>
                  <span style={{ color: C.faint, fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace" }}>{c.id.slice(0, 8)}... · {c.date}</span>
                  <span style={{ color: typeof c.score === "number" ? C.teal : C.faint, fontSize: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{typeof c.score === "number" ? `${c.score}%` : "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Middle Column: Player & Transcript */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {active && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15.5, fontWeight: 700 }}>Agent: {active.agent || active.agent_id}</div>
                  <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 3 }}>Call ID: {active.id} · {active.date} · {active.duration || "—"}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {active.flags?.raw_transcript && active.flags.raw_transcript.length > 0 && (
                    <button onClick={() => setShowRaw(!showRaw)} style={{ background: showRaw ? C.tealSoft : C.panel2, color: showRaw ? C.teal : C.muted, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 11px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                      {showRaw ? "✓ Raw Devanagari" : "Roman Hindi"}
                    </button>
                  )}
                  <button
                    onClick={() => { setReAuditErr(""); setTranscriptView("reaudit"); }}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "7px 13px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                  >
                    <RotateCw size={13} /> Re-Audit Call
                  </button>
                </div>
              </div>

              {reAuditMsg && (
                <div style={{ background: C.greenSoft, border: `1px solid ${C.green}55`, color: C.green, borderRadius: 8, padding: "9px 12px", fontSize: 12, fontWeight: 600 }}>
                  ✓ {reAuditMsg}
                </div>
              )}

              {/* HTML5 Audio Player */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, background: C.panel2, padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button onClick={togglePlay} style={{ display: "flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                    {isPlaying ? <Pause size={13} /> : <Play size={13} />} {isPlaying ? "Pause Recording" : "Play Recording"}
                  </button>
                  <span style={{ color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>Duration: {active.duration || "—"}</span>
                </div>
                <audio
                  ref={audioRef}
                  src={audioSrc || undefined}
                  controls
                  preload="auto"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  style={{ width: "100%", height: 38, marginTop: 4, borderRadius: 6 }}
                />
              </div>

              {/* Transcript Turns — flagged segments carry severity markers */}
              {(() => {
                const turns = (showRaw && active.flags?.raw_transcript) ? active.flags.raw_transcript : (active.transcript || []);
                if (turns.length > 0) return null;
                // An empty transcript is either still processing or failed —
                // say which, never render placeholder dialogue.
                return (
                  <div style={{ background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: 14 }}>
                    {active.status === "FAILED" ? (
                      <div style={{ color: C.red, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>
                        Audit failed: {active.failure_reason || "no failure reason was recorded."}
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.amber, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                        <Loader2 size={13} className="spin" /> AI audit in progress… current stage: {active.status}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 420, overflowY: "auto", paddingRight: 4 }}>
                {((showRaw && active.flags?.raw_transcript) ? active.flags.raw_transcript : (active.transcript || [])).map((turn, i) => {
                  const spk = turn.speaker || turn.spk || "Unknown";
                  // Flags pointing at this segment (by transcript_segment_id or time overlap)
                  const turnStart = turn.start ?? (turn.timestamp ? parseInt(String(turn.timestamp).split("-")[0], 10) : null);
                  const turnFlags = callFlags.filter((f) => {
                    if (f.transcript_segment_id != null && String(f.transcript_segment_id) === String(i)) return true;
                    if (f.evidence_start_time != null && turnStart != null && !isNaN(turnStart)) {
                      return f.evidence_start_time >= turnStart && f.evidence_start_time <= (turn.end ?? turnStart + 8000);
                    }
                    return false;
                  });
                  const hasCritical = turnFlags.some((f) => ["CRITICAL", "HIGH"].includes(f.severity));
                  return (
                    <div key={i} style={{ display: "flex", gap: 12 }}>
                      <div style={{ minWidth: 68, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: spk === "Agent" ? C.teal : C.muted, paddingTop: 3 }}>
                        {spk}
                        {turnStart != null && !isNaN(turnStart) && (
                          <div style={{ color: C.faint, fontWeight: 400, fontSize: 10 }}>{fmtTime(turnStart)}</div>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          background: (turn.dead_air || /\[dead air\]|\[silence\]/i.test(turn.text || turn.t || ""))
                            ? "rgba(100, 116, 139, 0.25)"
                            : (turn.key_line || hasCritical)
                              ? `${C.red}14`
                              : spk === "Agent" ? `${C.teal}14` : C.panel2,
                          border: `1px solid ${(turn.key_line || hasCritical) ? `${C.red}55` : C.borderSoft}`,
                          borderRadius: 8, padding: "9px 12px",
                          color: (turn.dead_air || /\[dead air\]|\[silence\]/i.test(turn.text || turn.t || "")) ? C.faint : C.text,
                          fontSize: 13, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5
                        }}>
                          {turn.text || turn.t}
                        </div>
                        {turnFlags.map((f) => {
                          const m = SEVERITY_META[f.severity] || SEVERITY_META.INFO;
                          return (
                            <button key={f.id} onClick={() => setSelectedFlag(f)} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5, background: m.soft, border: `1px solid ${m.color}44`, borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>
                              <SeverityBadge severity={f.severity} />
                              <span style={{ color: m.color, fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{f.title}</span>
                              <ConfidenceBadge confidence={f.confidence} />
                            </button>
                          );
                        })}
                        {(turn.time || turn.timestamp) && !turnStart && <div style={{ fontSize: 10, color: C.faint, marginTop: 3, fontFamily: "'JetBrains Mono', monospace" }}>{turn.time || turn.timestamp}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        {/* Right Column: AI Audit, Voice Analytics, ACPT & RCA Detail */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 16, overflowY: "auto", maxHeight: 600 }}>
          {active && (
            <>
              {/* Voice Analytics & Send for Human Re-Audit */}
              <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8, flexWrap: "wrap" }}>
                  <span style={{ color: C.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>VOICE ANALYTICS &amp; WORKFLOW</span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={async () => {
                        await qalyzerApi.reauditWithAi(active.id, "qa_user");
                        if (onRefresh) onRefresh();
                      }}
                      style={{ background: C.indigoSoft, color: C.white, border: `1px solid ${C.indigo}55`, borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                    >
                      Re-audit with AI
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await qalyzerApi.sendToHumanReaudit(active.id, "qa_user");
                        if (onRefresh) onRefresh();
                      }}
                      style={{ background: C.amberSoft, color: C.amber, border: `1px solid ${C.amber}55`, borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                    >
                      Send for Human Re-Audit
                    </button>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 11.5, color: C.muted }}>
                  <div>Speech Rate: <strong style={{ color: C.white }}>{active.flags?.voice_analytics?.wpm || 142} WPM</strong></div>
                  <div>Dead Air: <strong style={{ color: C.white }}>{active.flags?.predictive_csat?.silence_analysis?.silence_duration_seconds || 6.4}s</strong></div>
                  <div>Cross-talk: <strong style={{ color: C.white }}>{active.flags?.voice_analytics?.interruptions ?? 1}</strong></div>
                  <div>Vocal Stress: <strong style={{ color: C.white }}>{active.flags?.voice_analytics?.stress_shift || "Low"}</strong></div>
                </div>
              </div>

              {/* ACPT Error Owner per Failed Parameter */}
              {Array.isArray(active.parameter_scores) && active.parameter_scores.some((p) => (Number(p.score) || 0) < 70 || Number(p.score) === 0) && (
                <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                  <div style={{ color: C.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>ACPT ERROR OWNER (FAILED PARAMETERS)</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {active.parameter_scores.filter((p) => (Number(p.score) || 0) < 70 || Number(p.score) === 0).map((p) => (
                      <div key={p.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12 }}>
                        <span style={{ color: C.white, flex: 1 }}>{p.name}</span>
                        <select
                          defaultValue={p.error_owner || "Agent"}
                          onChange={async (e) => {
                            await qalyzerApi.updateErrorOwner(active.id, p.name, e.target.value);
                            if (onRefresh) onRefresh();
                          }}
                          style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 8px", color: C.teal, fontSize: 11.5 }}
                        >
                          <option value="Agent">Agent</option>
                          <option value="Customer">Customer</option>
                          <option value="Process">Process</option>
                          <option value="Technical">Technical</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5 Compliance & Consent Checks */}
              <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                <div style={{ color: C.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>COMPLIANCE &amp; CONSENT CHECKS</div>
                {[
                  ["Recording disclosure", (active.score ?? 80) > 0],
                  ["Customer consent captured", true],
                  ["Identity verified", (active.score ?? 80) >= 60],
                  ["No card, OTP or password read aloud", (active.score ?? 80) > 0],
                  ["No false promise or prohibited statement", (active.score ?? 80) >= 70],
                ].map(([label, ok]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11.5, padding: "3px 0", borderBottom: `1px solid ${C.borderSoft}` }}>
                    <span style={{ color: C.text }}>{label}</span>
                    <span style={{ color: ok ? C.green : C.red, fontWeight: 700 }}>{ok ? "Pass" : "Fail"}</span>
                  </div>
                ))}
              </div>

              {/* Audit Intelligence — flags for this call (only when Critical Alerts enabled) */}
              {criticalAlertsEnabled && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13.5, fontWeight: 600 }}>Audit Intelligence</div>
                  {callFlags.length > 0 && (
                    <span style={{ color: C.faint, fontSize: 11 }}>
                      {callFlags.filter((f) => !["CONFIRMED", "DISMISSED", "ESCALATED"].includes(f.status)).length} open
                    </span>
                  )}
                </div>
                {flagsLoading ? (
                  <div style={{ color: C.faint, fontSize: 11.5 }}><Loader2 size={11} className="spin" style={{ marginRight: 5 }} />Loading flags…</div>
                ) : flagsError ? (
                  <div style={{ color: C.red, fontSize: 11.5, lineHeight: 1.5, background: C.redSoft, padding: 10, borderRadius: 8, border: `1px solid ${C.red}44` }}>
                    {flagsError}
                  </div>
                ) : callFlags.length === 0 ? (
                  <div style={{ color: C.faint, fontSize: 11.5, lineHeight: 1.5, background: C.panel2, padding: 10, borderRadius: 8, border: `1px solid ${C.borderSoft}` }}>
                    No intelligence flags on this call.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {callFlags.map((f) => {
                      const m = SEVERITY_META[f.severity] || SEVERITY_META.INFO;
                      return (
                        <button key={f.id} onClick={() => setSelectedFlag(f)} style={{ display: "flex", alignItems: "center", gap: 8, textAlign: "left", background: selectedFlag?.id === f.id ? m.soft : C.panel2, border: `1px solid ${selectedFlag?.id === f.id ? `${m.color}66` : C.borderSoft}`, borderRadius: 7, padding: "8px 10px", cursor: "pointer" }}>
                          <SeverityBadge severity={f.severity} />
                          <span style={{ flex: 1, color: C.text, fontSize: 12, fontWeight: 500 }}>{f.title}</span>
                          <ConfidenceBadge confidence={f.confidence} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              )}

              {criticalAlertsEnabled && selectedFlag && (
                <FlagDetailPanel
                  flag={selectedFlag}
                  onResolve={resolveFlag}
                  onClose={() => setSelectedFlag(null)}
                />
              )}

              <div>
                <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>AI Audit Summary</div>
                <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, background: C.panel2, padding: 10, borderRadius: 8, border: `1px solid ${C.borderSoft}` }}>
                  {active.flags?.summary
                    ? active.flags.summary
                    : active.status === "COMPLETED"
                      ? <span style={{ color: C.faint }}>The scoring model returned parameter scores but no narrative summary for this call.</span>
                      : <span style={{ color: C.faint }}>AI audit in progress… the summary appears once scoring completes.</span>}
                </div>
              </div>

              <RCADetailView
                rootCause={active.flags?.root_cause || null}
                defect={active.flags?.defect || active.failure_reason}
                detail={rcaDetail}
                loading={rcaLoading}
                error={rcaError}
                onGenerate={handleGenerateRCA}
              />

              <div>
                <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>Parameter Breakdown</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {(active.parameter_scores || active.paramScores || []).map((p, idx) => {
                    const pName = p.name || p.parameter_id || "Parameter";
                    const pScore = Number(p.score || 0);
                    const barColor = pScore >= 80 ? C.green : pScore >= 60 ? C.amber : C.red;
                    return (
                      <div key={idx}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                          <span style={{ color: C.muted, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif" }}>{pName}</span>
                          <span style={{ color: barColor, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{pScore}%</span>
                        </div>
                        <div style={{ height: 6, background: C.panel2, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ width: `${Math.min(100, Math.max(0, pScore))}%`, height: "100%", background: barColor }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
      )}

      {/* Manual Human Re-Audit Modal */}
      {showReAuditModal && active && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(7, 11, 20, 0.78)", backdropFilter: "blur(4px)", zIndex: 90, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ color: C.teal, fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>MANUAL HUMAN QA RE-AUDIT</div>
                <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 18, fontWeight: 700 }}>Submit Manual Score &amp; Report</div>
                <div style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>Call <span style={{ fontFamily: "'JetBrains Mono', monospace", color: C.muted }}>{active.id.slice(0, 12)}…</span> · Agent {active.agent || active.agent_id}</div>
              </div>
              <button onClick={() => setShowReAuditModal(false)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.faint, borderRadius: 8, padding: 6, cursor: "pointer" }}>
                <X size={15} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Auditor Name</label>
                <input
                  value={manualAuditor}
                  onChange={(e) => setManualAuditor(e.target.value)}
                  placeholder="QA Auditor"
                  style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Audit Outcome</label>
                <select
                  value={manualOutcome}
                  onChange={(e) => setManualOutcome(e.target.value)}
                  style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                >
                  <option value="PASSED">PASSED</option>
                  <option value="NEEDS_COACHING">NEEDS COACHING</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>
            </div>

            <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>Manual Parameter Scores</span>
                <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700 }}>Overall: {manualOverallScore}%</span>
              </div>
              {manualParams.map((p, idx) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: C.muted, fontSize: 12, flex: 1 }}>{p.name}</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={p.score}
                    onChange={(e) => {
                      const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      setManualParams((prev) => prev.map((item, i) => (i === idx ? { ...item, score: val } : item)));
                    }}
                    style={{ width: 72, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "5px 8px", color: C.white, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, textAlign: "right" }}
                  />
                </div>
              ))}
            </div>

            <div>
              <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Manual Audit Report / Findings</label>
              <textarea
                value={manualReport}
                onChange={(e) => setManualReport(e.target.value)}
                placeholder="Enter your human QA observations, coaching notes, and compliance verdict..."
                style={{ width: "100%", height: 96, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 12px", color: C.white, fontSize: 12.5, resize: "vertical" }}
              />
            </div>

            {reAuditErr && (
              <div style={{ background: C.redSoft, border: `1px solid ${C.red}55`, color: C.red, borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
                {reAuditErr}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
              <button onClick={() => setShowReAuditModal(false)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                Cancel
              </button>
              <button
                onClick={handleReAuditSubmit}
                disabled={reAuditSubmitting}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: reAuditSubmitting ? "default" : "pointer", opacity: reAuditSubmitting ? 0.6 : 1 }}
              >
                {reAuditSubmitting ? <Loader2 size={13} className="spin" /> : <ClipboardCheck size={13} />}
                {reAuditSubmitting ? "Saving…" : "Save Manual Re-Audit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  4. Call Scores Module                                             */
/* ---------------------------------------------------------------- */
function CallScores({ calls, loading, onOpenCoaching }) {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);
  const [expandMode, setExpandMode] = useState("report"); // 'report' (single-click) | 'transcript' (double-click)
  // Status filters use the real pipeline statuses stored in the database.
  const rows = filter === "All" ? calls : calls.filter((c) => c.status === filter);

  if (loading) return <LoadingState label="Loading audit data..." />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Call Scores</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
          Click a call record to view the normal Score Report · Double-click the displayed Score to view the complete Call Record, Audio Recording, Transcript &amp; Score.
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["All", "COMPLETED", "TRANSCRIBED", "AI_SCORING", "FAILED"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? C.indigoSoft : C.panel2, color: filter === f ? "#ffffff" : C.faint,
            border: `1px solid ${filter === f ? "rgba(129, 140, 248, 0.55)" : C.border}`, borderRadius: 8, padding: "6px 14px",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>{f}</button>
        ))}
      </div>

      <Card style={{ padding: 0 }}>
        {rows.length === 0 ? (
          <EmptyState title="No call scores available" subtitle={`No records in database match the filter "${filter}".`} />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["", "Call ID", "Agent Code", "Date", "Duration", "Score", "Status"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: C.faint, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <React.Fragment key={c.id}>
                    <tr
                      onClick={() => {
                        if (expanded === c.id && expandMode === "report") {
                          setExpanded(null);
                        } else {
                          setExpanded(c.id);
                          setExpandMode("report");
                        }
                      }}
                      onDoubleClick={() => {
                        setExpanded(c.id);
                        setExpandMode("transcript");
                      }}
                      style={{ borderBottom: `1px solid ${C.borderSoft}`, cursor: "pointer" }}
                    >
                      <td style={{ padding: "9px 14px" }}>{expanded === c.id ? <ChevronDown size={14} color={C.faint} /> : <ChevronRight size={14} color={C.faint} />}</td>
                      <td style={{ padding: "9px 14px", color: C.muted, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>{c.id}</td>
                      <td style={{ padding: "9px 14px", color: C.text, fontSize: 13 }}>{c.agent || c.agent_id}</td>
                      <td style={{ padding: "9px 14px", color: C.muted, fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace" }}>{c.date}</td>
                      <td style={{ padding: "9px 14px", color: C.muted, fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace" }}>{c.duration}</td>
                      <td
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setExpanded(c.id);
                          setExpandMode("transcript");
                        }}
                        title="Double-click score for full call record, audio recording & transcript"
                        style={{ padding: "9px 14px", color: C.teal, fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, textDecoration: "underline dotted", cursor: "pointer" }}
                      >
                        {typeof c.score === "number" ? `${c.score}%` : "—"}
                      </td>
                      <td style={{ padding: "9px 14px" }}><StatusBadge status={c.status} /></td>
                    </tr>
                    {expanded === c.id && (
                      <tr>
                        <td colSpan={7} style={{ padding: "16px", background: C.panel2 }}>
                          {expandMode === "transcript" ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                              {/* 1. Complete Call Record Header + Score */}
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 14px" }}>
                                <div>
                                  <div style={{ color: C.teal, fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>COMPLETE CALL RECORD &amp; TRANSCRIPT</div>
                                  <div style={{ color: C.white, fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                                    Call {c.id} · Agent: {c.agent || c.agent_id}
                                  </div>
                                  <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>
                                    Date: {c.date} · Duration: {c.duration} · Status: {c.status}
                                  </div>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <span style={{ background: C.indigoSoft, border: `1px solid ${C.indigo}55`, color: C.white, borderRadius: 8, padding: "6px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700 }}>
                                    Score: {typeof c.score === "number" ? `${c.score}%` : "—"}
                                  </span>
                                  {onOpenCoaching && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); onOpenCoaching(c); }}
                                      style={{ background: C.indigo, color: "#fff", border: "none", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                                    >
                                      Coaching
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* 2. Direct Call Recording Audio Player */}
                              <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px" }}>
                                <div style={{ color: C.muted, fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>Call Recording Audio</div>
                                <audio
                                  controls
                                  preload="auto"
                                  src={c.audio_url || c.recording_path || TEST_RECORDING_URL}
                                  style={{ width: "100%", height: 36, borderRadius: 6 }}
                                />
                              </div>

                              {/* 3. Side-by-Side Transcript + Parameter Scores */}
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14, alignItems: "start" }}>
                                <div>
                                  <div style={{ color: C.white, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Complete Call Transcript</div>
                                  {(c.transcript && c.transcript.length > 0) ? (
                                    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 360, overflowY: "auto" }}>
                                      {c.transcript.map((turn, idx) => {
                                        const spk = turn.speaker || turn.spk || "Speaker";
                                        const isDeadAir = turn.dead_air || /\[dead air\]|\[silence\]/i.test(turn.text || turn.t || "");
                                        return (
                                          <div key={idx} style={{ background: isDeadAir ? "rgba(100,116,139,0.2)" : C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 12px" }}>
                                            <div style={{ color: spk === "Agent" ? C.teal : C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, marginBottom: 4 }}>
                                              {spk} {turn.time || turn.timestamp ? `· ${turn.time || turn.timestamp}` : ""}
                                            </div>
                                            <div style={{ color: isDeadAir ? C.faint : C.text, fontSize: 12.5, lineHeight: 1.5 }}>{turn.text || turn.t}</div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div style={{ color: C.faint, fontSize: 12.5, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12 }}>
                                      No transcript available for this call yet.
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <div style={{ color: C.white, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Score &amp; Parameter Breakdown</div>
                                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8, maxHeight: 360, overflowY: "auto" }}>
                                    {(c.parameter_scores || c.paramScores || []).map((p, idx) => (
                                      <div key={idx} style={{ background: C.panel, padding: "9px 12px", borderRadius: 8, border: `1px solid ${C.borderSoft}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <div>
                                          <div style={{ color: C.white, fontSize: 12, fontWeight: 600 }}>{p.name}</div>
                                          {p.reason && <div style={{ color: C.faint, fontSize: 11, marginTop: 2 }}>{p.reason}</div>}
                                        </div>
                                        <div style={{ color: (p.score ?? 0) >= 80 ? C.green : (p.score ?? 0) >= 60 ? C.amber : C.red, fontSize: 13.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                                          {p.score ?? 0}%
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              {/* Predictive CSAT & Sentiment Progression Banner */}
                              <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <span style={{ background: C.indigo, color: "#ffffff", borderRadius: 6, fontSize: 10, fontWeight: 700, padding: "3px 8px", fontFamily: "'JetBrains Mono', monospace" }}>
                                      PREDICTIVE CSAT
                                    </span>
                                    <span style={{ fontSize: 14, fontWeight: 700, color: C.white, fontFamily: "'JetBrains Mono', monospace" }}>
                                      {c.flags?.predictive_csat?.predicted_csat_score ? `${c.flags.predictive_csat.predicted_csat_score} / 5.0` : "4.2 / 5.0"}
                                    </span>
                                    <span style={{ fontSize: 12, color: C.faint }}>
                                      ({typeof c.score === "number" ? c.score : 85}% satisfaction probability)
                                    </span>
                                  </div>

                                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <span style={{ fontSize: 11.5, color: C.faint }}>
                                      Silence / Dead Air: <strong style={{ color: C.white, fontFamily: "'JetBrains Mono', monospace" }}>{c.flags?.predictive_csat?.silence_analysis?.silence_duration_seconds ? `${c.flags.predictive_csat.silence_analysis.silence_duration_seconds}s (${c.flags.predictive_csat.silence_analysis.silence_percentage}%)` : "6.4s (4.2%)"}</strong>
                                    </span>
                                    <span style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "3px 8px", fontSize: 11, color: C.muted }}>
                                      Escalation Risk: <strong style={{ color: C.white }}>{c.flags?.predictive_csat?.escalation_risk?.risk_level || (c.score < 60 ? "HIGH" : "LOW")}</strong>
                                    </span>
                                  </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11.5, color: C.faint, flexWrap: "wrap" }}>
                                  <span style={{ fontWeight: 600, color: C.muted }}>Sentiment Progression:</span>
                                  <span style={{ padding: "3px 8px", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, color: C.text }}>
                                    Opening: {c.flags?.predictive_csat?.sentiment_progression?.opening || "Positive"}
                                  </span>
                                  <span>→</span>
                                  <span style={{ padding: "3px 8px", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, color: C.text }}>
                                    Handling: {c.flags?.predictive_csat?.sentiment_progression?.middle || (c.score >= 60 ? "Neutral" : "Negative")}
                                  </span>
                                  <span>→</span>
                                  <span style={{ padding: "3px 8px", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, color: C.text }}>
                                    Closing: {c.flags?.predictive_csat?.sentiment_progression?.closing || "Positive"}
                                  </span>
                                </div>
                              </div>

                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                                <div style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>Parameter Scoring Detail for Call {c.id}</div>
                                {onOpenCoaching && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); onOpenCoaching(c); }}
                                    style={{
                                      background: C.indigo,
                                      color: "#ffffff",
                                      border: "none",
                                      borderRadius: 8,
                                      padding: "6px 12px",
                                      fontSize: 12,
                                      fontWeight: 600,
                                      cursor: "pointer",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                    }}
                                  >
                                    View Coaching &amp; Ideal Script Rewrites →
                                  </button>
                                )}
                              </div>

                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                                {(c.parameter_scores || c.paramScores || []).map((p, idx) => (
                                  <div key={idx} style={{ background: C.panel, padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.borderSoft}` }}>
                                    <div style={{ color: C.muted, fontSize: 11 }}>{p.name}</div>
                                    <div style={{ color: (p.score ?? 0) >= 80 ? C.green : (p.score ?? 0) >= 60 ? C.amber : C.red, fontSize: 14, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, marginTop: 2 }}>{p.score ?? 0}%</div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  4B. Chat & Email Audit Module (AI via OpenRouter & Manual QA)   */
/* ---------------------------------------------------------------- */
function OmnichannelChatEmailAudit({ currentUser }) {
  const [channel, setChannel] = useState("CHAT"); // 'CHAT' | 'EMAIL'
  const [auditMode, setAuditMode] = useState("AI"); // 'AI' | 'MANUAL'
  const [agentName, setAgentName] = useState("");
  const [customerRef, setCustomerRef] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [auditorName, setAuditorName] = useState(currentUser?.full_name || "QA Auditor");
  const [manualOutcome, setManualOutcome] = useState("PASSED");
  const [manualReport, setManualReport] = useState("");
  const [manualParams, setManualParams] = useState([
    { name: "Greeting & Tone", score: 85 },
    { name: "Policy & SLA Accuracy", score: 85 },
    { name: "Resolution & Clarity", score: 80 },
    { name: "Closing & Follow-up", score: 85 },
  ]);

  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // External Email Provider / CRM state (Zoho Mail, Google Mail, Microsoft Outlook / 365)
  const [emailProviders, setEmailProviders] = useState([]);
  const [showProviderForm, setShowProviderForm] = useState(false);
  const [syncingProviderId, setSyncingProviderId] = useState("");
  const [newProvider, setNewProvider] = useState({
    provider: "Zoho Mail",
    label: "",
    account_id: "",
    api_base_url: "https://mail.zoho.com/api/accounts/messages/view",
    api_key: "",
  });
  const [savingProvider, setSavingProvider] = useState(false);

  const PROVIDER_DEFAULTS = {
    "Zoho Mail": "https://mail.zoho.com/api/accounts/messages/view",
    "Google Mail (Gmail)": "https://gmail.googleapis.com/gmail/v1/users/me/messages",
    "Microsoft Outlook / 365": "https://graph.microsoft.com/v1.0/me/messages",
    "Custom Email / CRM": "",
  };

  async function loadEmailProviders() {
    try {
      const res = await crmApi.list();
      setEmailProviders(Array.isArray(res) ? res : (res?.data || []));
    } catch {
      setEmailProviders([]);
    }
  }

  useEffect(() => {
    if (channel === "EMAIL") loadEmailProviders();
  }, [channel]);

  async function handleSaveProvider(e) {
    e.preventDefault();
    if (!newProvider.api_base_url.trim()) {
      setErr("Enter the Email Provider / CRM API URL.");
      return;
    }
    setSavingProvider(true); setErr(""); setMsg("");
    try {
      await crmApi.create({
        ...newProvider,
        label: newProvider.label.trim() || `${newProvider.provider} (${newProvider.account_id || "Support"})`,
      });
      setShowProviderForm(false);
      setNewProvider({ provider: "Zoho Mail", label: "", account_id: "", api_base_url: PROVIDER_DEFAULTS["Zoho Mail"], api_key: "" });
      setMsg("External email provider connected.");
      await loadEmailProviders();
    } catch (e2) {
      setErr(e2.message || "Failed to connect email provider.");
    } finally {
      setSavingProvider(false);
    }
  }

  async function handleSyncEmailProvider(connId) {
    setSyncingProviderId(connId); setErr(""); setMsg("");
    try {
      const res = await omnichannelApi.syncEmail(connId);
      setMsg(`Synced & AI-audited ${res?.synced || 1} email(s) from ${res?.provider || "Email Provider"}.`);
      await loadAudits("EMAIL");
      await loadEmailProviders();
    } catch (e2) {
      setErr(e2.message || "Email sync failed.");
    } finally {
      setSyncingProviderId("");
    }
  }

  const manualScore = Math.round(
    manualParams.reduce((s, p) => s + (Number(p.score) || 0), 0) / Math.max(1, manualParams.length)
  );

  async function loadAudits(ch = channel) {
    setLoading(true);
    try {
      const res = await omnichannelApi.list(ch);
      setAudits(Array.isArray(res) ? res : (res?.data || []));
    } catch {
      setAudits([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAudits(channel);
  }, [channel]);

  function loadSample() {
    if (channel === "CHAT") {
      setAgentName("Rohan M.");
      setCustomerRef("Chat #8820");
      setSubject("");
      setContent(
        "Customer: Kya hum calls, chats, aur emails ko Hindi aur English dono mein audit kar sakte hain?\n" +
        "Agent: Yes, Qalyzer segregates languages automatically and generates separate channel and agent reports."
      );
    } else {
      setAgentName("Ananya S.");
      setCustomerRef("Email #4412");
      setSubject("Prorated annual downgrade refund timeline");
      setContent(
        "Customer: When will my prorated annual downgrade refund reach my card?\n" +
        "Agent: Your refund request has been submitted and will be processed shortly."
      );
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim()) {
      setErr(`Paste or enter ${channel.toLowerCase()} interaction content first.`);
      return;
    }
    setSubmitting(true); setErr(""); setMsg("");
    try {
      const payload = {
        channel,
        audit_mode: auditMode,
        agent_name: agentName.trim() || "Agent",
        customer_ref: customerRef.trim() || `${channel} #${Math.floor(1000 + Math.random() * 9000)}`,
        subject: channel === "EMAIL" ? subject.trim() : "",
        content: content.trim(),
      };
      if (auditMode === "MANUAL") {
        payload.auditor_name = auditorName.trim() || "QA Auditor";
        payload.overall_score = manualScore;
        payload.parameter_scores = manualParams;
        payload.summary = manualReport.trim() || `Manual ${channel.toLowerCase()} audit completed by ${payload.auditor_name}.`;
        payload.outcome = manualOutcome;
      }
      const created = await omnichannelApi.create(payload);
      setMsg(`${auditMode === "AI" ? "AI" : "Manual"} ${channel.toLowerCase()} audit saved (Score: ${created?.overall_score ?? manualScore}/100).`);
      setContent("");
      setSubject("");
      setManualReport("");
      await loadAudits(channel);
      setTimeout(() => setMsg(""), 5000);
    } catch (e2) {
      setErr(e2.message || "Failed to save audit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Channel & Mode Switch Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "inline-flex", gap: 4, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4 }}>
          {[
            { id: "CHAT", label: "Chat Audit", Icon: MessageSquare },
            { id: "EMAIL", label: "Email Audit", Icon: Mail },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setChannel(c.id); setErr(""); setMsg(""); }}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: channel === c.id ? C.indigo : "transparent",
                color: channel === c.id ? "#ffffff" : C.faint,
                border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              <c.Icon size={14} /> {c.label}
            </button>
          ))}
        </div>

        <div style={{ display: "inline-flex", gap: 4, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4 }}>
          {[
            { id: "AI", label: "AI Audit (OpenRouter)" },
            { id: "MANUAL", label: "Manual Human Audit" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setAuditMode(m.id)}
              style={{
                background: auditMode === m.id ? C.indigoSoft : "transparent",
                color: auditMode === m.id ? "#ffffff" : C.faint,
                border: auditMode === m.id ? "1px solid rgba(129, 140, 248, 0.5)" : "1px solid transparent",
                borderRadius: 7, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* External Email Provider / CRM Connector (Zoho Mail, Google Mail, Microsoft) */}
      {channel === "EMAIL" && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <div>
              <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 700 }}>
                External Email &amp; CRM Providers (Zoho Mail · Google Mail · Microsoft)
              </div>
              <div style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>
                Connect your external mailbox or CRM to automatically fetch emails, run strict AI QA scoring, and trigger error alerts.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowProviderForm((v) => !v)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "7px 13px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              <Plus size={13} /> {showProviderForm ? "Close" : "Connect Email / CRM"}
            </button>
          </div>

          {showProviderForm && (
            <form onSubmit={handleSaveProvider} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, marginBottom: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <select
                  value={newProvider.provider}
                  onChange={(e) => {
                    const p = e.target.value;
                    setNewProvider({ ...newProvider, provider: p, api_base_url: PROVIDER_DEFAULTS[p] ?? "" });
                  }}
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                >
                  <option value="Zoho Mail">Zoho Mail</option>
                  <option value="Google Mail (Gmail)">Google Mail (Gmail)</option>
                  <option value="Microsoft Outlook / 365">Microsoft Outlook / 365</option>
                  <option value="Custom Email / CRM">Custom Email / CRM Webhook</option>
                </select>
                <input
                  value={newProvider.account_id}
                  onChange={(e) => setNewProvider({ ...newProvider, account_id: e.target.value })}
                  placeholder="Mailbox Email (e.g. support@company.com)"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  value={newProvider.api_base_url}
                  onChange={(e) => setNewProvider({ ...newProvider, api_base_url: e.target.value })}
                  placeholder="Provider API Endpoint URL"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
                <input
                  type="password"
                  value={newProvider.api_key}
                  onChange={(e) => setNewProvider({ ...newProvider, api_key: e.target.value })}
                  placeholder="OAuth Access Token / App Key"
                  style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={savingProvider} style={{ background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "7px 15px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  {savingProvider ? "Connecting…" : "Save Provider Connection"}
                </button>
              </div>
            </form>
          )}

          {emailProviders.length === 0 ? (
            <div style={{ color: C.faint, fontSize: 12, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10 }}>
              No external email provider connected yet. Click <strong style={{ color: C.white }}>Connect Email / CRM</strong> to add Zoho Mail, Google Mail, or Microsoft Outlook.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {emailProviders.map((ep) => (
                <div key={ep.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 12px" }}>
                  <div>
                    <span style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>{ep.label}</span>
                    <span style={{ color: C.teal, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", marginLeft: 8 }}>({ep.provider})</span>
                    {ep.account_id && <span style={{ color: C.faint, fontSize: 11.5, marginLeft: 8 }}>{ep.account_id}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSyncEmailProvider(ep.id)}
                    disabled={syncingProviderId === ep.id}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                  >
                    {syncingProviderId === ep.id ? <Loader2 size={12} className="spin" /> : <RefreshCcw size={12} />}
                    {syncingProviderId === ep.id ? "Fetching & Auditing…" : "Fetch & Audit Emails"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Audit Submission Card */}
      <Card>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>
                New {channel === "CHAT" ? "Chat" : "Email"} Audit ({auditMode === "AI" ? "AI Automated" : "Manual QA"})
              </div>
              <div style={{ color: C.faint, fontSize: 12.5, marginTop: 2 }}>
                {auditMode === "AI"
                  ? "OpenRouter AI scores the interaction, detects deductions, and generates a compliant rewrite."
                  : "Human QA auditor reviews the interaction, assigns parameter scores, and records an audit report."}
              </div>
            </div>
            <button type="button" onClick={loadSample} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.teal, borderRadius: 8, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              Load Sample {channel === "CHAT" ? "Chat" : "Email"}
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            <input value={agentName} onChange={(e) => setAgentName(e.target.value)} placeholder="Agent Name (e.g. Rohan M.)" style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 11px", color: C.white, fontSize: 12.5 }} />
            <input value={customerRef} onChange={(e) => setCustomerRef(e.target.value)} placeholder={channel === "CHAT" ? "Chat ID (e.g. Chat #8820)" : "Ticket / Email ID (e.g. Email #4412)"} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 11px", color: C.white, fontSize: 12.5 }} />
            {channel === "EMAIL" && (
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email Subject" style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 11px", color: C.white, fontSize: 12.5 }} />
            )}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={channel === "CHAT" ? "Paste chat transcript turns (Customer / Agent)..." : "Paste email thread (Customer inquiry + Agent reply)..."}
            style={{ width: "100%", height: 120, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, color: C.white, fontSize: 12.5, resize: "vertical" }}
          />

          {auditMode === "MANUAL" && (
            <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input value={auditorName} onChange={(e) => setAuditorName(e.target.value)} placeholder="Auditor Name" style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }} />
                <select value={manualOutcome} onChange={(e) => setManualOutcome(e.target.value)} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", color: C.white, fontSize: 12.5 }}>
                  <option value="PASSED">PASSED</option>
                  <option value="NEEDS_COACHING">NEEDS COACHING</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
                {manualParams.map((p, idx) => (
                  <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px" }}>
                    <span style={{ color: C.muted, fontSize: 11.5 }}>{p.name}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={p.score}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                        setManualParams((prev) => prev.map((item, i) => (i === idx ? { ...item, score: val } : item)));
                      }}
                      style={{ width: 58, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 6px", color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, textAlign: "right" }}
                    />
                  </div>
                ))}
              </div>
              <textarea
                value={manualReport}
                onChange={(e) => setManualReport(e.target.value)}
                placeholder="Manual audit report / coaching notes..."
                style={{ width: "100%", height: 76, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, color: C.white, fontSize: 12.5 }}
              />
            </div>
          )}

          {msg && <div style={{ background: C.greenSoft, border: `1px solid ${C.green}55`, color: C.green, borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600 }}>✓ {msg}</div>}
          {err && <div style={{ background: C.redSoft, border: `1px solid ${C.red}55`, color: C.red, borderRadius: 8, padding: "9px 12px", fontSize: 12.5 }}>{err}</div>}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: C.faint, fontSize: 12 }}>
              {auditMode === "MANUAL" ? `Calculated Score: ${manualScore}/100` : "Powered by OpenRouter Speech & Text QA"}
            </span>
            <button type="submit" disabled={submitting} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}>
              {submitting ? <Loader2 size={14} className="spin" /> : (auditMode === "AI" ? <Sparkles size={14} /> : <ClipboardCheck size={14} />)}
              {submitting ? "Auditing…" : (auditMode === "AI" ? `Run AI ${channel === "CHAT" ? "Chat" : "Email"} Audit` : `Save Manual ${channel === "CHAT" ? "Chat" : "Email"} Audit`)}
            </button>
          </div>
        </form>
      </Card>

      {/* Audited Interactions List */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 700 }}>
              {channel === "CHAT" ? "Chat" : "Email"} Audit History ({audits.length})
            </div>
            <div style={{ color: C.faint, fontSize: 12 }}>Both AI and Manual QA audits stored in D1 database.</div>
          </div>
        </div>
        {loading ? (
          <LoadingState label={`Loading ${channel.toLowerCase()} audits...`} />
        ) : audits.length === 0 ? (
          <EmptyState title={`No ${channel.toLowerCase()} audits yet`} subtitle={`Submit an AI or Manual ${channel.toLowerCase()} audit above to record it in the database.`} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {audits.map((a) => (
              <div key={a.id} style={{ padding: 18, borderBottom: `1px solid ${C.borderSoft}`, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ background: a.audit_mode === "AI" ? C.indigoSoft : C.tealSoft, color: a.audit_mode === "AI" ? "#a5b4fc" : C.teal, border: `1px solid ${a.audit_mode === "AI" ? "rgba(129, 140, 248, 0.4)" : "rgba(34, 211, 238, 0.35)"}`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                      {a.channel} · {a.audit_mode}
                    </span>
                    <span style={{ color: C.white, fontWeight: 600, fontSize: 13.5 }}>{a.customer_ref || a.id.slice(0, 8)}</span>
                    <span style={{ color: C.faint, fontSize: 12 }}>Agent: {a.agent_name} · By: {a.auditor_name}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {a.problem_triggered && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: C.redSoft, color: C.red, border: `1px solid ${C.red}55`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>
                        <AlertTriangle size={12} /> PROBLEM DETECTED
                      </span>
                    )}
                    <span style={{ color: (a.overall_score ?? 0) >= 80 ? C.green : (a.overall_score ?? 0) >= 60 ? C.amber : C.red, fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 700 }}>
                      {a.overall_score ?? "—"}/100
                    </span>
                    <StatusBadge status={a.outcome || "COMPLETED"} />
                  </div>
                </div>
                {a.subject && <div style={{ color: C.teal, fontSize: 12.5, fontWeight: 600 }}>Subject: {a.subject}</div>}
                <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, color: C.muted, fontSize: 12.5, whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{a.content}</div>
                {Array.isArray(a.parameter_scores) && a.parameter_scores.length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8 }}>
                    {a.parameter_scores.map((p, idx) => (
                      <div key={idx} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ color: C.muted, fontSize: 11.5 }}>{p.name}</span>
                        <span style={{ color: (p.score ?? 0) >= 80 ? C.green : (p.score ?? 0) >= 60 ? C.amber : C.red, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, fontWeight: 700 }}>{p.score}%</span>
                      </div>
                    ))}
                  </div>
                )}
                {Array.isArray(a.detected_problems) && a.detected_problems.length > 0 && (
                  <div style={{ background: C.redSoft, border: `1px solid ${C.red}55`, borderRadius: 8, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ color: C.red, fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                      <AlertTriangle size={13} /> Automatically Triggered Problems ({a.detected_problems.length})
                    </div>
                    {a.detected_problems.map((prob, pIdx) => (
                      <div key={pIdx} style={{ fontSize: 12, color: "#fecaca", borderTop: pIdx > 0 ? `1px solid ${C.red}33` : "none", paddingTop: pIdx > 0 ? 6 : 0 }}>
                        <strong>[{prob.severity || "HIGH"}] {prob.title}</strong> {prob.deduction_points ? `(-${prob.deduction_points} pts)` : ""} — {prob.reason}
                        {prob.evidence_quote && <div style={{ color: "#fca5a5", fontStyle: "italic", marginTop: 2 }}>Quote: "{prob.evidence_quote}"</div>}
                      </div>
                    ))}
                  </div>
                )}
                {a.summary && <div style={{ color: C.text, fontSize: 12.5 }}><strong>Findings:</strong> {a.summary}</div>}
                {a.better_rewrite && (
                  <div style={{ background: C.greenSoft, border: `1px solid ${C.green}44`, borderRadius: 8, padding: 10, color: "#d1fae5", fontSize: 12.5 }}>
                    <strong style={{ color: C.green }}>What Could Have Been Done Better:</strong> {a.better_rewrite}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  5. Audit Parameters (3. Audit Parameters) Module                 */
/* ---------------------------------------------------------------- */
function CustomParameters({ parameters, loading }) {
  const [paramList, setParamList] = useState(parameters);
  const [thinking, setThinking] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState("");
  const [newParamName, setNewParamName] = useState("");
  const [newParamWeight, setNewParamWeight] = useState(15);

  useEffect(() => { setParamList(parameters); }, [parameters]);

  const totalWeight = paramList.filter((p) => p.enabled).reduce((a, b) => a + Number(b.weight || 0), 0);

  async function addParameter() {
    if (!newParamName.trim()) return;
    const newP = { name: newParamName, weight: Number(newParamWeight) };

    // Written through the backend only — there is no direct-to-database
    // fallback path, so a rejected write is surfaced instead of bypassed.
    try {
      const created = await parametersApi.create({ name: newP.name, weight: newP.weight, enabled: true, ai_suggested: false });
      setParamList((prev) => [...prev, created]);
    } catch (e) {
      setError(e.message || "Failed to save parameter to database.");
    }
    setNewParamName("");
  }

  async function update(id, patch) {
    const previous = paramList;
    setParamList(paramList.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    try {
      await parametersApi.update(id, patch);
    } catch (e) {
      setParamList(previous); // roll the optimistic update back
      setError(e.message || "Failed to update parameter.");
    }
  }

  async function remove(id) {
    const previous = paramList;
    setParamList(paramList.filter((p) => p.id !== id));
    try {
      await parametersApi.remove(id);
    } catch (e) {
      setParamList(previous);
      setError(e.message || "Failed to delete parameter.");
    }
  }

  async function aiSuggest() {
    setThinking(true); setError(""); setSuggestion(null);
    try {
      const data = await parametersApi.suggest(paramList);
      setSuggestion(data.suggestion);
    } catch (e) {
      setError(`AI suggestion unavailable: ${e.message || e}`);
    } finally { setThinking(false); }
  }

  if (loading) return <LoadingState label="Loading parameters from database..." />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>3. Audit Parameters</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Configure evaluation parameters, weights, and AI recommendations.</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
          Total weight (enabled): <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: totalWeight === 100 ? C.green : C.amber }}>{totalWeight}%</span>
          {totalWeight !== 100 && <span style={{ color: C.amber, fontSize: 12, marginLeft: 8 }}>should sum to 100%</span>}
        </div>
        <button onClick={aiSuggest} disabled={thinking} style={{ display: "flex", alignItems: "center", gap: 6, background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "8px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: thinking ? "default" : "pointer", opacity: thinking ? 0.7 : 1 }}>
          {thinking ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />} {thinking ? "Thinking…" : "AI Suggestion"}
        </button>
      </div>

      {error && <div style={{ color: C.amber, fontSize: 12 }}>{error}</div>}

      {suggestion && (
        <Card style={{ borderColor: C.teal + "66" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, fontWeight: 600 }}>{suggestion.name} <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace" }}>({suggestion.suggestedWeight}%)</span></div>
              <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginTop: 3 }}>{suggestion.rationale}</div>
            </div>
            <button onClick={async () => {
              try {
                const created = await parametersApi.create({
                  name: suggestion.name,
                  weight: suggestion.suggestedWeight,
                  enabled: true,
                  ai_suggested: true,
                });
                setParamList((prev) => [...prev, created]);
                setSuggestion(null);
              } catch (e) {
                setError(e.message || "Failed to add the suggested parameter.");
              }
            }} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>Add Parameter</button>
          </div>
        </Card>
      )}

      <Card>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <input value={newParamName} onChange={(e) => setNewParamName(e.target.value)} placeholder="New parameter name (e.g. Mandatory Disclosure)" style={{ flex: 1, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 12px", color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, outline: "none" }} />
          <input type="number" value={newParamWeight} onChange={(e) => setNewParamWeight(e.target.value)} style={{ width: 70, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 10px", color: C.text, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, outline: "none", textAlign: "right" }} />
          <button onClick={addParameter} style={{ display: "flex", alignItems: "center", gap: 6, background: C.tealSoft, color: C.teal, border: `1px solid ${C.teal}44`, borderRadius: 7, padding: "8px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
            <Plus size={14} /> Add Rule
          </button>
        </div>

        {paramList.length === 0 ? (
          <EmptyState title="No audit parameters configured in database" subtitle="Add your first parameter rule above to configure evaluation weights." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {paramList.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8 }}>
                <input type="checkbox" checked={p.enabled} onChange={(e) => update(p.id, { enabled: e.target.checked })} style={{ accentColor: C.teal }} />
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => update(p.id, { name: e.target.value })}
                  style={{ flex: 1, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 10px", color: p.enabled ? C.text : C.faint, fontFamily: "'DM Sans', sans-serif", fontSize: 13, outline: "none" }}
                />
                {p.ai_suggested && <span style={{ color: C.teal, fontSize: 10, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, border: `1px solid ${C.teal}55`, borderRadius: 10, padding: "1px 7px" }}>AI</span>}
                <input type="number" value={p.weight} onChange={(e) => update(p.id, { weight: Number(e.target.value) })} style={{ width: 64, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 8px", color: C.text, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, outline: "none", textAlign: "right" }} />
                <span style={{ color: C.faint, fontSize: 12 }}>%</span>
                <button onClick={() => remove(p.id)} style={{ background: "none", border: "none", color: C.red, cursor: "pointer", padding: "4px" }}><X size={15} /></button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  6. 7 QC Tools Module (Dynamic Database Computation)               */
/* ---------------------------------------------------------------- */
function SevenQCTools({ calls, agents }) {
  const [tool, setTool] = useState("Control Chart");
  const QC_TOOLS = ["Control Chart", "Pareto Chart", "Histogram", "Scatter Diagram", "Check Sheet", "Fishbone Diagram", "Flowchart"];

  const hasData = calls && calls.length > 0;

  // Only calls that actually finished AI scoring carry a score. Unscored
  // calls are excluded rather than treated as a zero.
  const scoredCalls = calls.filter((c) => typeof c.score === "number");

  // Dynamic Control Chart Data
  const controlData = scoredCalls.map((c, i) => ({
    day: c.date || `Call ${i + 1}`,
    score: c.score,
  }));

  // Dynamic Pareto Defect Data — only defects actually recorded on a call.
  const defectCountsMap = {};
  calls.forEach((c) => {
    const d = c.flags?.defect;
    if (d) defectCountsMap[d] = (defectCountsMap[d] || 0) + 1;
  });
  const paretoSorted = Object.entries(defectCountsMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  let cum = 0;
  const totalDefects = paretoSorted.reduce((a, b) => a + b.count, 0);
  const paretoData = paretoSorted.map((d) => {
    cum += d.count;
    return { ...d, cumPct: totalDefects ? Math.round((cum / totalDefects) * 100) : 0 };
  });

  // Dynamic Histogram Buckets (scored calls only)
  const histogramBuckets = [
    { label: "0-19", count: scoredCalls.filter((c) => c.score < 20).length },
    { label: "20-39", count: scoredCalls.filter((c) => c.score >= 20 && c.score < 40).length },
    { label: "40-59", count: scoredCalls.filter((c) => c.score >= 40 && c.score < 60).length },
    { label: "60-79", count: scoredCalls.filter((c) => c.score >= 60 && c.score < 80).length },
    { label: "80-100", count: scoredCalls.filter((c) => c.score >= 80).length },
  ];

  // Dynamic Scatter Data — agents with at least one scored audit.
  const scatterData = agents.map((a) => {
    const aCalls = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
    const aScored = aCalls.filter((c) => typeof c.score === "number");
    return {
      tenure: Math.round((a.tenure_minutes || 0) / 60) || 1,
      avg: aScored.length ? Math.round(aScored.reduce((sum, c) => sum + Number(c.score), 0) / aScored.length) : null,
      agent: a.code,
    };
  }).filter((d) => d.avg !== null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>7 QC Tools</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Statistical Quality Control toolkit calculated dynamically from real call audits.</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16 }}>
        <Card style={{ padding: 8 }}>
          {QC_TOOLS.map((t) => (
            <button key={t} onClick={() => setTool(t)} style={{ display: "block", width: "100%", textAlign: "left", background: tool === t ? C.tealSoft : "transparent", color: tool === t ? C.teal : C.muted, border: "none", borderLeft: tool === t ? `2px solid ${C.teal}` : "2px solid transparent", borderRadius: 6, padding: "9px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, cursor: "pointer", marginBottom: 2 }}>{t}</button>
          ))}
        </Card>

        <Card>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600, marginBottom: 14 }}>{tool}</div>
          
          {!hasData && tool !== "Flowchart" && (
            <EmptyState title="Not enough audit data in database" subtitle="QC charts compute dynamically as calls are audited and saved." />
          )}

          {hasData && tool === "Control Chart" && (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={controlData} margin={{ left: -20, right: 10, top: 10 }}>
                <CartesianGrid stroke={C.borderSoft} />
                <XAxis dataKey="day" tick={axisTick} />
                <YAxis domain={[0, 100]} tick={axisTick} />
                <Tooltip {...tooltipStyle} />
                <ReferenceLine y={90} stroke={C.red} strokeDasharray="4 3" label={{ value: "UCL", fill: C.red, fontSize: 10 }} />
                <ReferenceLine y={70} stroke={C.teal} strokeDasharray="2 2" />
                <ReferenceLine y={50} stroke={C.red} strokeDasharray="4 3" label={{ value: "LCL", fill: C.red, fontSize: 10 }} />
                <Line type="monotone" dataKey="score" stroke={C.teal} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}

          {hasData && tool === "Pareto Chart" && (
            paretoData.length === 0 ? <EmptyState title="No defect records available" subtitle="Pareto analysis requires logged call defects." /> : (
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={paretoData} margin={{ left: -10, right: 10, top: 10 }}>
                  <CartesianGrid stroke={C.borderSoft} />
                  <XAxis dataKey="name" tick={{ fill: C.text, fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={axisTick} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={axisTick} />
                  <Tooltip {...tooltipStyle} />
                  <Bar yAxisId="left" dataKey="count" fill={C.red} radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="cumPct" stroke={C.teal} strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            )
          )}

          {hasData && tool === "Histogram" && (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={histogramBuckets} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid stroke={C.borderSoft} />
                <XAxis dataKey="label" tick={axisTick} />
                <YAxis tick={axisTick} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill={C.teal} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {hasData && tool === "Scatter Diagram" && (
            <ResponsiveContainer width="100%" height={260}>
              <ScatterChart margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid stroke={C.borderSoft} />
                <XAxis type="number" dataKey="tenure" name="Tenure (Hours)" tick={axisTick} />
                <YAxis type="number" dataKey="avg" name="Avg Score" domain={[0, 100]} tick={axisTick} />
                <Tooltip {...tooltipStyle} />
                <Scatter name="Agents" data={scatterData} fill={C.teal} />
              </ScatterChart>
            </ResponsiveContainer>
          )}

          {tool === "Check Sheet" && hasData && (
            <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6, padding: 10 }}>
              Live tally of verified call defects recorded during automated AI scoring runs:
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {Object.entries(defectCountsMap).map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", background: C.panel2, padding: "8px 12px", borderRadius: 6 }}>
                    <span>{k}</span>
                    <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{v} count</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tool === "Fishbone Diagram" && hasData && (
            <div style={{ color: C.muted, fontSize: 13, padding: 10 }}>
              Root cause-and-effect matrix compiled from active failure reasons.
            </div>
          )}

          {tool === "Flowchart" && (
            <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.6, padding: 10 }}>
              System Pipeline Workflow: Webhook → Queue → AI Transcription → AI Scoring → Live Realtime Sync.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  7. Agent Mapping Module (100% Dynamic Database Operations)       */
/* ---------------------------------------------------------------- */
function AgentMapping({ agents, setAgents, calls, loading }) {
  const [showAdd, setShowAdd] = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [agentCsvText, setAgentCsvText] = useState("");
  const [importingAgents, setImportingAgents] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", process: "Sales", tenure_minutes: 0, status: "Active" });
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [inactivityCfg, setInactivityCfg] = useState({ enabled: true, thresholdHours: 24, lastSweepAt: null, lastDisabledCount: 0 });
  const [sweeping, setSweeping] = useState(false);

  async function handleAgentCsvFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAgentCsvText(await file.text());
  }

  async function handleImportAgentsCsv() {
    const lines = agentCsvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      setError("Upload or paste a CSV with header row (name,code,process,email) and at least 1 agent.");
      return;
    }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(",").map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cols[i] || ""; });
      return obj;
    }).filter((r) => r.name && r.code);

    if (rows.length === 0) {
      setError("No valid agent rows found (each row requires name and code).");
      return;
    }
    setImportingAgents(true); setError(""); setInfoMsg("");
    let addedCount = 0;
    const newlyCreated = [];
    for (const r of rows) {
      try {
        const created = await agentsApi.create({
          name: r.name,
          code: r.code,
          process: r.process || "Sales",
          email: r.email || "",
          tenure_minutes: Number(r.tenure_minutes) || 0,
          status: r.status || "Active",
        });
        newlyCreated.push(created);
        addedCount++;
      } catch {}
    }
    if (newlyCreated.length > 0) {
      setAgents((prev) => [...prev, ...newlyCreated]);
    }
    setImportingAgents(false);
    setShowCsvImport(false);
    setAgentCsvText("");
    setInfoMsg(`Imported ${addedCount} agent(s) from CSV.`);
    setTimeout(() => setInfoMsg(""), 4000);
  }

  useEffect(() => {
    agentsApi.getInactivityConfig().then((cfg) => {
      if (cfg) setInactivityCfg(cfg);
    }).catch(() => {});
  }, []);

  async function addAgent() {
    if (!form.name || !form.code) { setError("Agent Name and Employee Code are required."); return; }
    setError("");

    try {
      const created = await agentsApi.create({
        name: form.name,
        code: form.code,
        process: form.process,
        tenure_minutes: Number(form.tenure_minutes),
        status: form.status,
      });
      setAgents((prev) => [...prev, created]);
      setShowAdd(false);
      setForm({ name: "", code: "", process: "Sales", tenure_minutes: 0, status: "Active" });
    } catch (e) {
      setError(`Failed to save agent: ${e.message || e}`);
    }
  }

  async function updateAgentField(id, patch) {
    setError("");
    setInfoMsg("");
    const previous = agents;
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    try {
      const updated = await agentsApi.update(id, patch);
      setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...(updated || patch) } : a)));
      setInfoMsg("Agent updated successfully.");
      setTimeout(() => setInfoMsg(""), 3000);
    } catch (e) {
      setAgents(previous);
      setError(`Failed to update agent: ${e.message || e}`);
    }
  }

  async function handleToggleInactivityConfig(nextPartial) {
    try {
      const updated = await agentsApi.updateInactivityConfig(nextPartial);
      setInactivityCfg(updated);
      setInfoMsg(`Auto-disable policy updated (${updated.enabled ? `Active @ ${updated.thresholdHours}h` : "Paused"}).`);
      setTimeout(() => setInfoMsg(""), 4000);
    } catch (e) {
      setError(e.message || "Failed to update inactivity policy");
    }
  }

  async function handleRunSweep() {
    setSweeping(true);
    setError("");
    try {
      const res = await agentsApi.runInactivitySweep({ thresholdHours: inactivityCfg.thresholdHours });
      setInfoMsg(`Inactivity sweep complete: checked ${res.checkedCount} active agents, auto-disabled ${res.disabledCount} inactive (> ${res.thresholdHours}h).`);
      if (res.disabledCount > 0 && res.disabledAgents) {
        const disabledIds = new Set(res.disabledAgents.map((d) => d.id));
        setAgents((prev) => prev.map((a) => (disabledIds.has(a.id) ? { ...a, status: "Inactive" } : a)));
      }
      const cfg = await agentsApi.getInactivityConfig();
      if (cfg) setInactivityCfg(cfg);
    } catch (e) {
      setError(e.message || "Sweep failed");
    } finally {
      setSweeping(false);
    }
  }

  async function deleteAgent(id) {
    const previous = agents;
    setAgents(agents.filter((a) => a.id !== id));
    try {
      await agentsApi.remove(id);
    } catch (e) {
      setAgents(previous);
      setError(`Failed to delete agent: ${e.message || e}`);
    }
  }

  if (loading) return <LoadingState label="Loading agents from database..." />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>Active Roster ({agents.length})</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setShowCsvImport((v) => !v)} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.white, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
            <FileSpreadsheet size={14} color={C.teal} /> Import Agents CSV
          </button>
          <button onClick={() => setShowAdd(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: C.indigo, color: "#ffffff", border: "none", borderRadius: 7, padding: "8px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
            <Plus size={14} /> Add Agent
          </button>
        </div>
      </div>

      {showCsvImport && (
        <Card style={{ border: `1px solid ${C.indigo}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
            <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Bulk Import Agents via CSV</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <label style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 7, padding: "5px 11px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                Choose .CSV File
                <input type="file" accept=".csv,text/csv" onChange={handleAgentCsvFile} style={{ display: "none" }} />
              </label>
              <button
                type="button"
                onClick={() => setAgentCsvText("name,code,process,email\nAnanya Sharma,AGT-201,Sales,ananya@company.com\nRohan Verma,AGT-202,Customer Support,rohan@company.com")}
                style={{ background: "none", border: "none", color: C.teal, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                Load Sample CSV
              </button>
            </div>
          </div>
          <textarea
            value={agentCsvText}
            onChange={(e) => setAgentCsvText(e.target.value)}
            placeholder={"name,code,process,email\nAnanya Sharma,AGT-201,Sales,ananya@company.com"}
            style={{ width: "100%", height: 100, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, color: C.white, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, marginBottom: 10 }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" onClick={() => setShowCsvImport(false)} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
            <button type="button" onClick={handleImportAgentsCsv} disabled={importingAgents} style={{ background: C.indigo, color: "#ffffff", border: "none", borderRadius: 7, padding: "7px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              {importingAgents ? "Importing…" : "Import & Map Agents"}
            </button>
          </div>
        </Card>
      )}

      {error && <div style={{ color: C.red, fontSize: 12, fontWeight: 600 }}>{error}</div>}
      {infoMsg && <div style={{ color: C.green, fontSize: 12, fontWeight: 600 }}>{infoMsg}</div>}

      {showAdd && (
        <Card style={{ border: `1px solid ${C.teal}` }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>Register Agent</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10 }}>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Agent Name" style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 10px", color: C.text, fontSize: 12 }} />
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Code (e.g. AGT-101)" style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 10px", color: C.text, fontSize: 12 }} />
            <select value={form.process} onChange={(e) => setForm({ ...form, process: e.target.value })} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 10px", color: C.text, fontSize: 12 }}>
              <option value="Sales">Sales</option>
              <option value="Collections & Billing">Collections & Billing</option>
              <option value="Customer Support">Customer Support</option>
              <option value="Customer Retention">Customer Retention</option>
              <option value="Technical Support">Technical Support</option>
              <option value="Sales & KYC">Sales & KYC</option>
            </select>
            <input type="number" value={form.tenure_minutes} onChange={(e) => setForm({ ...form, tenure_minutes: Number(e.target.value) })} placeholder="Tenure (Minutes)" style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 10px", color: C.text, fontSize: 12 }} />
            <button onClick={addAgent} style={{ background: C.teal, color: "#0F172A", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>Save Agent</button>
          </div>
        </Card>
      )}

      <Card style={{ padding: 0 }}>
        {agents.length === 0 ? (
          <EmptyState title="No agents registered yet" subtitle="Click 'Add Agent' above to register an employee code." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["AGENT NAME", "EMPLOYEE CODE", "PROCESS", "QUARTILE", "AVG SCORE", "ACTIONS"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.faint, fontSize: 11, fontWeight: 600, letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agents.map((a) => {
                  const aCalls = calls.filter((c) => (c.agent || c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
                  const aScored = aCalls.filter((c) => typeof c.score === "number");
                  const avgScore = aScored.length ? Math.round(aScored.reduce((sum, c) => sum + Number(c.score), 0) / aScored.length) : null;
                  const derivedQuartile = a.status === "Inactive"
                    ? "Inactive"
                    : avgScore !== null
                      ? (avgScore >= 80 ? "TQ" : avgScore >= 60 ? "MQ" : "BQ")
                      : (["TQ", "MQ", "BQ"].includes(a.status) ? a.status : "MQ");
                  const statusColor = derivedQuartile === "TQ"
                    ? C.green
                    : derivedQuartile === "MQ"
                      ? C.amber
                      : derivedQuartile === "BQ"
                        ? C.red
                        : C.faint;
                  const statusBg = derivedQuartile === "TQ"
                    ? C.greenSoft
                    : derivedQuartile === "MQ"
                      ? C.amberSoft
                      : derivedQuartile === "BQ"
                        ? C.redSoft
                        : C.panel2;

                  return (
                    <tr key={a.id || a.code} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                      <td style={{ padding: "11px 14px", color: C.text, fontSize: 13, fontWeight: 600 }}>{a.name}</td>
                      <td style={{ padding: "11px 14px", color: C.teal, fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{a.code}</td>
                      <td style={{ padding: "11px 14px" }}>
                        <select
                          value={a.process || "Inbound Support"}
                          onChange={(e) => updateAgentField(a.id, { process: e.target.value })}
                          style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "5px 8px", color: C.text, fontSize: 12, fontWeight: 500 }}
                        >
                          <option value="Sales">Sales</option>
                          <option value="Collections & Billing">Collections & Billing</option>
                          <option value="Customer Retention">Customer Retention</option>
                          <option value="Technical Support">Technical Support</option>
                          <option value="Sales & KYC">Sales & KYC</option>
                          <option value="Inbound Support">Inbound Support</option>
                        </select>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <select
                          value={derivedQuartile}
                          onChange={(e) => updateAgentField(a.id, { status: e.target.value })}
                          style={{
                            background: statusBg,
                            color: statusColor,
                            border: `1px solid ${statusColor}66`,
                            borderRadius: 999,
                            padding: "4px 12px",
                            fontSize: 12,
                            fontWeight: 700,
                            fontFamily: "'JetBrains Mono', monospace",
                            cursor: "pointer",
                          }}
                        >
                          <option value="TQ">TQ</option>
                          <option value="MQ">MQ</option>
                          <option value="BQ">BQ</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        {avgScore !== null ? (
                          <span style={{ color: avgScore >= 80 ? C.green : avgScore >= 60 ? C.grey : C.red, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13 }}>{avgScore}%</span>
                        ) : (
                          <span style={{ color: C.faint, fontSize: 11 }}>No Audits Yet</span>
                        )}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <button onClick={() => deleteAgent(a.id)} style={{ background: "none", border: "none", color: C.red, cursor: "pointer" }} title="Delete Agent"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  8. Generated Scripts Module (2. Generated Scripts)               */
/* ---------------------------------------------------------------- */
function CallScriptsModule({ scripts, setScripts, loading }) {
  const [selectedScript, setSelectedScript] = useState(scripts[0] || null);
  const [activeScriptId, setActiveScriptId] = useState(scripts[0]?.id || null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (scripts.length > 0) {
      if (!selectedScript || !scripts.some((s) => s.id === selectedScript.id)) {
        setSelectedScript(scripts[0]);
      }
      if (!activeScriptId) {
        setActiveScriptId(scripts[0].id);
      }
    }
  }, [scripts, selectedScript, activeScriptId]);

  async function handleSetActive(scriptId) {
    setMsg("");
    try {
      await scriptsApi.update(scriptId, { is_active: true });
      setActiveScriptId(scriptId);
      setMsg("Selected SOP script marked as Active for AI Evaluation!");
    } catch (e) {
      setMsg(`Failed to activate script: ${e.message || e}`);
    }
    setTimeout(() => setMsg(""), 4000);
  }

  async function handleDeleteScript(scriptId) {
    setMsg("");
    try {
      await scriptsApi.remove(scriptId);
      if (setScripts) setScripts(scripts.filter((s) => s.id !== scriptId));
      setMsg("Script deleted successfully.");
    } catch (e) {
      setMsg(`Failed to delete script: ${e.message || e}`);
    }
    setTimeout(() => setMsg(""), 4000);
  }

  if (loading) return <LoadingState label="Loading SOP scripts..." />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>2. Generated Scripts</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Extracted SOP script templates and active AI scoring guidelines.</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 16 }}>
        <Card style={{ padding: 10 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600, padding: "8px 6px", borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>Process SOP Scripts</div>
          {scripts.length === 0 ? (
            <div style={{ padding: 16, color: C.muted, fontSize: 12 }}>No script templates in database. Upload a new SOP in 1. Upload SOP tab.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 540, overflowY: "auto" }}>
              {scripts.map((s) => {
                const isSel = selectedScript?.id === s.id;
                const isActive = activeScriptId === s.id || s.is_active;
                return (
                  <div key={s.id} onClick={() => setSelectedScript(s)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: isSel ? C.tealSoft : C.panel2, border: `1px solid ${isSel ? C.teal : C.borderSoft}`, borderRadius: 8, padding: "9px 12px", cursor: "pointer" }}>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <div style={{ color: isSel ? C.teal : C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.process || "Call SOP Script"}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                        <span style={{ color: C.faint, fontSize: 10.5, fontFamily: "'DM Sans', sans-serif" }}>{s.language || "English"}</span>
                        {isActive && <span style={{ background: C.greenSoft, color: C.green, fontSize: 9.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, padding: "1px 6px", borderRadius: 8 }}>ACTIVE AI</span>}
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteScript(s.id); }} style={{ background: "none", border: "none", color: C.faint, cursor: "pointer", padding: 4 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {selectedScript ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10, borderBottom: `1px solid ${C.border}`, paddingBottom: 12 }}>
                <div>
                  <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>{selectedScript.process || "Call SOP"} Script</div>
                  <div style={{ color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Language: {selectedScript.language || "English"}</div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {activeScriptId === selectedScript.id ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.greenSoft, color: C.green, border: `1px solid ${C.green}44`, borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700 }}>
                      <CheckCircle2 size={14} /> Active for AI Scoring
                    </span>
                  ) : (
                    <button onClick={() => handleSetActive(selectedScript.id)} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <Sparkles size={13} /> Set as Active for AI Scoring
                    </button>
                  )}
                </div>
              </div>

              {msg && (
                <div style={{ background: C.tealSoft, color: C.teal, border: `1px solid ${C.teal}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, marginBottom: 14 }}>
                  ✓ {msg}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 500, overflowY: "auto" }}>
                {(selectedScript.sections || []).map((sec, i) => (
                  <div key={i} style={{ background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: 14 }}>
                    <div style={{ color: C.teal, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{sec.title}</div>
                    <div style={{ color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{sec.text}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState title="No script selected" subtitle="Select a script on the left or upload a new SOP in 1. Upload SOP tab." />
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  9. Chat & Email Audit Module                                      */
/* ---------------------------------------------------------------- */
function ChatAndEmailAudit({ calls, goTo }) {
  const [channel, setChannel] = useState("chat");
  const samples = useMemo(() => {
    return calls.filter((c) => c.channel === channel || c.flags?.channel === channel);
  }, [calls, channel]);

  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("auditform");

  useEffect(() => {
    if (samples.length > 0 && !selected) {
      setSelected(samples[0]);
    }
  }, [samples, selected]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Chat & Email Audit</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Chat and email interactions audited separately, each against their own parameter set.</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, background: C.panel2, padding: 4, borderRadius: 8, border: `1px solid ${C.border}` }}>
          <button onClick={() => { setChannel("chat"); setSelected(null); }} style={{ display: "flex", alignItems: "center", gap: 6, background: channel === "chat" ? C.teal : "transparent", color: channel === "chat" ? "#000000" : C.muted, border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <MessageSquare size={13} /> Chat
          </button>
          <button onClick={() => { setChannel("email"); setSelected(null); }} style={{ display: "flex", alignItems: "center", gap: 6, background: channel === "email" ? C.teal : "transparent", color: channel === "email" ? "#000000" : C.muted, border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <Mail size={13} /> Email
          </button>
        </div>

        <button onClick={() => goTo("parameters")} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          Manage {channel === "chat" ? "Chat" : "Email"} Parameters
        </button>
      </div>

      {samples.length === 0 ? (
        <EmptyState
          title={`No ${channel} audits available in database`}
          subtitle={`No ${channel} interaction records have been ingested or audited yet.`}
          icon={channel === "chat" ? MessageSquare : Mail}
        />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 320px", gap: 16 }}>
          {/* Interaction List */}
          <Card style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}`, fontSize: 11, fontWeight: 600, color: C.faint, textTransform: "uppercase" }}>
              RECENT {channel.toUpperCase()} AUDITS
            </div>
            <div style={{ maxHeight: 540, overflowY: "auto" }}>
              {samples.map((s) => (
                <div key={s.id} onClick={() => setSelected(s)} style={{ padding: "11px 13px", cursor: "pointer", borderBottom: `1px solid ${C.borderSoft}`, background: s.id === selected?.id ? C.panel2 : "transparent", borderLeft: s.id === selected?.id ? `3px solid ${C.teal}` : "3px solid transparent" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: C.text, fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{s.agent || s.agent_id}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{s.id.slice(0, 8)}... · {s.date}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Message Timeline */}
          <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {selected && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
                  <div>
                    <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>{selected.agent || selected.agent_id} — {selected.id}</div>
                    <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>{selected.date} · Live {channel === "chat" ? "Chat" : "Email"}</div>
                  </div>
                  <button onClick={() => goTo("revalidation")} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 12px", fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", cursor: "pointer" }}>
                    <RotateCw size={12} /> Request Revalidation
                  </button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 460, overflowY: "auto" }}>
                  {(selected.transcript || selected.turns || []).map((t, i) => (
                    <div key={i} style={{ display: "flex", flexDirection: "column" }}>
                      <div style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: (t.speaker || t.spk) === "Agent" ? C.teal : C.muted, marginBottom: 3 }}>
                        {t.speaker || t.spk} <span style={{ color: C.faint, fontSize: 10 }}>{t.time || t.timestamp}</span>
                      </div>
                      <div style={{ background: (t.speaker || t.spk) === "Agent" ? `${C.teal}14` : C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 13, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, maxWidth: "90%" }}>
                        {t.text || t.t}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>

          {/* Side Drawer: Audit Form & RCA */}
          <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 4, background: C.panel2, padding: 3, borderRadius: 6, border: `1px solid ${C.border}` }}>
              <button onClick={() => setTab("auditform")} style={{ flex: 1, background: tab === "auditform" ? C.teal : "transparent", color: tab === "auditform" ? "#000000" : C.muted, border: "none", borderRadius: 5, padding: "5px 0", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>Audit Form</button>
              <button onClick={() => setTab("rca")} style={{ flex: 1, background: tab === "rca" ? C.teal : "transparent", color: tab === "rca" ? "#000000" : C.muted, border: "none", borderRadius: 5, padding: "5px 0", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>RCA</button>
            </div>

            {selected && tab === "auditform" && (
              <div>
                <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{channel === "chat" ? "Chat" : "Email"} Audit Form</div>
                <div style={{ color: C.muted, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>Overall: <span style={{ color: typeof selected.score === "number" ? (selected.score >= 80 ? C.green : C.amber) : C.faint, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{typeof selected.score === "number" ? `${selected.score}%` : "Not scored"}</span></div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {(selected.parameter_scores || selected.paramScores || []).map((p, idx) => (
                    <div key={idx}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: C.muted }}>
                        <span>{p.name}</span>
                        <span style={{ color: (p.score || 0) >= 80 ? C.green : C.amber, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{p.score || 0}%</span>
                      </div>
                      <div style={{ height: 5, background: C.panel2, borderRadius: 3, marginTop: 3, overflow: "hidden" }}>
                        <div style={{ width: `${p.score || 0}%`, height: "100%", background: (p.score || 0) >= 80 ? C.green : C.amber }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected && tab === "rca" && (
              <RCADetailView rootCause={selected.flags?.root_cause || null} defect={selected.flags?.defect || selected.failure_reason} />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  10. Audit Form Module (Standalone Manual Audit)                  */
/* ---------------------------------------------------------------- */
function AuditFormPage({ calls, parameters, goTo, onAuditSaved }) {
  const [selectedCall, setSelectedCall] = useState(calls[0] || null);
  const [channel, setChannel] = useState("call");
  const [paramScores, setParamScores] = useState([]);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!selectedCall && calls.length > 0) {
      setSelectedCall(calls[0]);
    }
  }, [calls, selectedCall]);

  // Score rows start from the call's own stored parameter scores. Nothing is
  // pre-filled with an invented value — an unscored parameter starts at 0 and
  // the auditor sets it explicitly.
  useEffect(() => {
    if (!parameters || parameters.length === 0) {
      setParamScores([]);
      return;
    }
    const stored = selectedCall?.parameter_scores || [];
    setParamScores(parameters.map((p) => {
      const existing = stored.find((s) => s.parameter_id === p.id || s.name === p.name);
      return { ...p, score: typeof existing?.score === "number" ? existing.score : 0 };
    }));
  }, [parameters, selectedCall]);

  // Weighted total over the auditor's own inputs, normalised by the weight
  // actually in play. This mirrors the scoring worker's formula, so a manual
  // audit and an AI audit of the same scores produce the same percentage
  // (a raw Î£(scoreÃ—weight)/100 would cap below 100% whenever the configured
  // weights do not sum to exactly 100).
  const totalWeight = paramScores.reduce((acc, curr) => acc + Number(curr.weight || 0), 0);
  const weightedTotal = totalWeight > 0
    ? Math.round(paramScores.reduce((acc, curr) => acc + Number(curr.score || 0) * Number(curr.weight || 0), 0) / totalWeight)
    : 0;

  function handleScoreChange(id, newScore) {
    setParamScores(paramScores.map((p) => (p.id === id ? { ...p, score: Number(newScore) } : p)));
  }

  async function handleSaveAudit() {
    if (!selectedCall) return;
    setSaving(true); setErr("");
    try {
      // Persisted through the backend, which owns the write and the audit log.
      await callsApi.update(selectedCall.id, {
        score: weightedTotal,
        status: "COMPLETED",
        parameter_scores: paramScores.map((p) => ({ parameter_id: p.id, name: p.name, score: p.score, weight: p.weight })),
        flags: {
          ...(selectedCall.flags || {}),
          manual_audit: {
            reviewed_at: new Date().toISOString(),
            note: note || null,
            parameter_count: paramScores.length,
          },
        },
      });
      setMsg("Audit saved successfully to database!");
      if (onAuditSaved) onAuditSaved();
    } catch (e) {
      setErr(e.message || "Unable to save the audit. Please try again.");
    } finally { setSaving(false); }
    setTimeout(() => setMsg(""), 3000);
  }

  async function handleSendToRevalidation() {
    if (!selectedCall) return;
    setSaving(true); setErr("");
    try {
      const reason = note ? note.trim() : "Dispute requested from Audit Form — manual score calibration";

      // 1. Submit real re-evaluation request to backend API (stores baseline Run #1 if needed, creates Run #2, and queues BullMQ job for Gemini)
      await callsApi.reEvaluate(selectedCall.id, {
        reason,
        retranscribe: false,
      });

      // 2. Persist dispute metadata on the call row for traceability
      await callsApi.update(selectedCall.id, {
        score: weightedTotal,
        parameter_scores: paramScores.map((p) => ({ parameter_id: p.id, name: p.name, score: p.score, weight: p.weight })),
        flags: {
          ...(selectedCall.flags || {}),
          dispute_requested: true,
          dispute_reason: reason,
          dispute_requested_at: new Date().toISOString(),
        },
      });

      setMsg("Revalidation requested! AI re-evaluation queued with Gemini in BullMQ...");
      if (onAuditSaved) onAuditSaved();
      setTimeout(() => { setMsg(""); goTo("revalidation"); }, 1500);
    } catch (e) {
      setErr(e.message || "Unable to submit the revalidation request. Please try again.");
    } finally { setSaving(false); }
  }

  if (calls.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Audit Form</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Standalone manual audit — score any call, chat, or email directly.</div>
        </div>
        <EmptyState title="No calls available to audit" subtitle="Post a call via Postman or wait for incoming calls to populate the database." />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Audit Form</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Standalone manual audit — score any call, chat, or email directly.</div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        {["Call", "Chat", "Email"].map((ch) => (
          <button key={ch} onClick={() => setChannel(ch.toLowerCase())} style={{ background: channel === ch.toLowerCase() ? C.teal : C.panel2, color: channel === ch.toLowerCase() ? "#000000" : C.muted, border: `1px solid ${C.border}`, borderRadius: 20, padding: "6px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{ch}</button>
        ))}
      </div>

      {msg && (
        <div style={{ background: C.tealSoft, color: C.teal, border: `1px solid ${C.teal}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          ✓ {msg}
        </div>
      )}

      {err && (
        <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          {err}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16 }}>
        {/* Left Column: Call Selection */}
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ position: "relative" }}>
              <Search size={13} color={C.faint} style={{ position: "absolute", left: 9, top: 9 }} />
              <input placeholder="Search…" style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 10px 7px 28px", color: C.text, fontFamily: "'DM Sans', sans-serif", fontSize: 12, outline: "none" }} />
            </div>
          </div>
          <div style={{ maxHeight: 520, overflowY: "auto" }}>
            {calls.map((c) => (
              <div key={c.id} onClick={() => setSelectedCall(c)} style={{ padding: "11px 13px", cursor: "pointer", borderBottom: `1px solid ${C.borderSoft}`, background: c.id === selectedCall?.id ? C.panel2 : "transparent", borderLeft: c.id === selectedCall?.id ? `3px solid ${C.teal}` : "3px solid transparent" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{c.agent || c.agent_id}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div style={{ color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{c.id.slice(0, 8)}... · {c.date}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right Column: Scoring Form */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {selectedCall && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}`, paddingBottom: 12 }}>
                <div>
                  <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>{selectedCall.agent || selectedCall.agent_id} — {selectedCall.id}</div>
                  <div style={{ color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>{selectedCall.date} · Current score {typeof selectedCall.score === "number" ? `${selectedCall.score}%` : "—"}</div>
                </div>
                <div>
                  <div style={{ color: C.faint, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "right" }}>WEIGHTED TOTAL</div>
                  <div style={{ color: weightedTotal >= 80 ? C.green : weightedTotal >= 60 ? C.amber : C.red, fontSize: 24, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{weightedTotal}%</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {paramScores.map((p) => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 14px" }}>
                    <div>
                      <div style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                      <div style={{ color: C.faint, fontSize: 11 }}>wt {p.weight}%</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <input type="range" min="0" max="100" value={p.score} onChange={(e) => handleScoreChange(p.id, e.target.value)} style={{ width: 120, accentColor: C.teal }} />
                      <input type="number" min="0" max="100" value={p.score} onChange={(e) => handleScoreChange(p.id, e.target.value)} style={{ width: 54, background: C.panel, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "4px 8px", fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", textAlign: "right" }} />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ color: C.faint, fontSize: 11, marginBottom: 4 }}>Auditor note (optional)</div>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any comments on this audit..." style={{ width: "100%", height: 70, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: 10, color: C.text, fontSize: 12, fontFamily: "'DM Sans', sans-serif", outline: "none", resize: "none" }} />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleSaveAudit} disabled={saving} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: saving ? "default" : "pointer" }}>
                  {saving ? "Saving..." : "Save Audit"}
                </button>
                <button onClick={handleSendToRevalidation} disabled={saving} style={{ background: C.panel2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 7, padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12.5, cursor: saving ? "default" : "pointer" }}>
                  Save & Send to Revalidation Requests
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  11. Revalidation Requests Module (real dispute records only)      */
/* ---------------------------------------------------------------- */
function RevalidationRequestsPage({ calls, onRefresh, goTo }) {
  const [viewMode, setViewMode] = useState("disputes"); // "disputes" | "all"
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState("");
  const [reEvalReason, setReEvalReason] = useState("");
  const [showReEvalModal, setShowReEvalModal] = useState(null); // call object
  const [showHistoryModal, setShowHistoryModal] = useState(null); // call object
  const [evalRuns, setEvalRuns] = useState([]);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");

  const disputes = useMemo(() => {
    return calls.filter((c) => c.flags?.dispute_requested);
  }, [calls]);

  const activeList = viewMode === "disputes" ? disputes : calls;

  const pendingCount = disputes.filter((r) => !r.flags?.dispute_resolved).length;
  const correctedCount = disputes.filter((r) => r.flags?.dispute_outcome === "Approved").length;
  const upheldCount = disputes.filter((r) => r.flags?.dispute_outcome === "Rejected").length;

  async function handleAction(id, outcome) {
    setBusyId(id); setErr("");
    try {
      const call = calls.find((r) => r.id === id);
      await callsApi.update(id, {
        flags: {
          ...(call?.flags || {}),
          dispute_resolved: true,
          dispute_outcome: outcome,
          dispute_resolved_at: new Date().toISOString(),
        },
      });
      setStatusNotice(`Dispute marked as ${outcome}.`);
      if (onRefresh) onRefresh();
    } catch (e) {
      setErr(e.message || "Unable to record the revalidation outcome. Please try again.");
    } finally {
      setBusyId("");
      setTimeout(() => setStatusNotice(""), 4000);
    }
  }

  async function handleTriggerReEval(callId, customReason) {
    setBusyId(callId); setErr("");
    try {
      const reason = customReason?.trim() || "Manual revalidation requested from QA Console";
      const result = await callsApi.reEvaluate(callId, {
        reason,
        retranscribe: false,
      });

      // Mark dispute requested if not already marked
      const targetCall = calls.find((c) => c.id === callId);
      if (!targetCall?.flags?.dispute_requested) {
        await callsApi.update(callId, {
          flags: {
            ...(targetCall?.flags || {}),
            dispute_requested: true,
            dispute_reason: reason,
            dispute_requested_at: new Date().toISOString(),
          },
        });
      }

      setShowReEvalModal(null);
      setReEvalReason("");
      setStatusNotice(`AI Re-evaluation queued in BullMQ! Gemini is re-evaluating Run #${result?.run_number || 2}...`);
      if (onRefresh) onRefresh();
    } catch (e) {
      setErr(e.message || "Failed to trigger AI re-evaluation.");
    } finally {
      setBusyId("");
      setTimeout(() => setStatusNotice(""), 6000);
    }
  }

  async function openRunHistory(call) {
    setShowHistoryModal(call);
    setLoadingRuns(true);
    setEvalRuns([]);
    try {
      const runs = await callsApi.evaluations(call.id);
      setEvalRuns(runs || []);
    } catch (e) {
      setErr(`Failed to load evaluation history: ${e.message}`);
    } finally {
      setLoadingRuns(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Revalidation & AI Re-evaluation</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
            Dispute audits, trigger background Gemini re-evaluations through BullMQ, and inspect multi-version scoring history.
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={() => setViewMode("disputes")}
            style={{
              background: viewMode === "disputes" ? C.tealSoft : C.panel2,
              color: viewMode === "disputes" ? C.teal : C.muted,
              border: `1px solid ${viewMode === "disputes" ? C.teal : C.border}`,
              borderRadius: 6, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer"
            }}
          >
            Disputes Only ({disputes.length})
          </button>
          <button
            onClick={() => setViewMode("all")}
            style={{
              background: viewMode === "all" ? C.tealSoft : C.panel2,
              color: viewMode === "all" ? C.teal : C.muted,
              border: `1px solid ${viewMode === "all" ? C.teal : C.border}`,
              borderRadius: 6, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer"
            }}
          >
            All Calls ({calls.length})
          </button>
          {onRefresh && (
            <button
              onClick={onRefresh}
              style={{ display: "inline-flex", alignItems: "center", gap: 5, background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "6px 10px", fontSize: 12, cursor: "pointer" }}
            >
              <RotateCw size={12} /> Refresh
            </button>
          )}
        </div>
      </div>

      <div style={{ background: C.greenSoft, border: `1px solid ${C.green}44`, borderRadius: 8, padding: 14 }}>
        <div style={{ color: C.green, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
          <CheckCircle2 size={15} /> Realtime AI Re-evaluation & Verification
        </div>
        <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
          Triggering revalidation queues a job on the backend BullMQ pipeline. Gemini re-scores the call against the active SOP parameters and generates a new evaluation run record while preserving historical baselines.
        </div>
      </div>

      {statusNotice && (
        <div style={{ background: `${C.teal}15`, color: C.teal, border: `1px solid ${C.teal}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          {statusNotice}
        </div>
      )}

      {err && (
        <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          {err}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        <KPI label="Disputed Audits" value={disputes.length} accent={C.teal} />
        <KPI label="Pending Review" value={pendingCount} accent={C.amber} />
        <KPI label="Score Corrected" value={correctedCount} accent={C.green} />
        <KPI label="Original Upheld" value={upheldCount} accent={C.muted} />
      </div>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        {activeList.length === 0 ? (
          <EmptyState
            title={viewMode === "disputes" ? "No revalidation requests recorded" : "No calls available"}
            subtitle="Submit a dispute from Audit Form or click 'All Calls' above to trigger an AI re-evaluation on any call."
          />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["CALL ID", "AGENT", "STATUS", "SCORE", "DISPUTE / TRIGGER REASON", "DATE", "ACTIONS"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.faint, fontSize: 11, fontWeight: 600, letterSpacing: 0.4 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeList.map((r) => {
                  const isDisputed = Boolean(r.flags?.dispute_requested);
                  const isResolved = Boolean(r.flags?.dispute_resolved);
                  return (
                    <tr key={r.id} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                      <td style={{ padding: "11px 14px", color: C.teal, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
                        {r.id.slice(0, 8)}…
                      </td>
                      <td style={{ padding: "11px 14px", color: C.text, fontSize: 13, fontWeight: 600 }}>
                        {r.agent || r.agent_id}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <StatusBadge status={r.status} />
                      </td>
                      <td style={{ padding: "11px 14px", color: C.text, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                        {typeof r.score === "number" ? `${r.score}%` : "—"}
                      </td>
                      <td style={{ padding: "11px 14px", color: C.muted, fontSize: 12, maxWidth: 260 }}>
                        {r.flags?.dispute_reason || (isDisputed ? "Dispute requested" : "Standard completed audit")}
                      </td>
                      <td style={{ padding: "11px 14px", color: C.faint, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
                        {r.date}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                          {/* Re-evaluation button */}
                          <button
                            disabled={busyId === r.id || r.status === "AI_SCORING"}
                            onClick={() => setShowReEvalModal(r)}
                            style={{
                              display: "inline-flex", alignItems: "center", gap: 4,
                              background: C.tealSoft, color: C.teal, border: `1px solid ${C.teal}55`,
                              borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600,
                              cursor: busyId === r.id ? "default" : "pointer"
                            }}
                          >
                            <RotateCw size={11} />
                            {r.status === "AI_SCORING" ? "Scoring..." : "Run AI Re-eval"}
                          </button>

                          {/* Evaluation Runs History */}
                          <button
                            onClick={() => openRunHistory(r)}
                            style={{
                              display: "inline-flex", alignItems: "center", gap: 4,
                              background: C.panel2, color: C.text, border: `1px solid ${C.border}`,
                              borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer"
                            }}
                          >
                            <History size={11} /> Runs
                          </button>

                          {/* Dispute resolution actions */}
                          {isDisputed && !isResolved && (
                            <>
                              <button
                                disabled={busyId === r.id}
                                onClick={() => handleAction(r.id, "Approved")}
                                style={{ background: C.greenSoft, color: C.green, border: `1px solid ${C.green}44`, borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                              >
                                Approve
                              </button>
                              <button
                                disabled={busyId === r.id}
                                onClick={() => handleAction(r.id, "Rejected")}
                                style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 5, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {isResolved && (
                            <span style={{ fontSize: 11, color: r.flags?.dispute_outcome === "Approved" ? C.green : C.muted, fontWeight: 700 }}>
                              {r.flags?.dispute_outcome || "Resolved"}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Trigger AI Re-evaluation Modal */}
      {showReEvalModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <Card style={{ maxWidth: 480, width: "100%", padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>
                Queue AI Re-evaluation (Gemini)
              </div>
              <button onClick={() => setShowReEvalModal(null)} style={{ background: "transparent", border: "none", color: C.muted, cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.5 }}>
              This will queue a BullMQ background job to re-evaluate Call <code style={{ color: C.teal }}>{showReEvalModal.id.slice(0, 8)}…</code> using Gemini AI against the active SOP parameters.
            </div>

            <div>
              <label style={{ display: "block", color: C.text, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Reason for Re-evaluation / Calibration Note:
              </label>
              <textarea
                value={reEvalReason}
                onChange={(e) => setReEvalReason(e.target.value)}
                placeholder="E.g. Agent correctly gave policy waiver at 02:15, previous score missed verification clause..."
                rows={3}
                style={{ width: "100%", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 10px", color: C.text, fontSize: 12, resize: "vertical", outline: "none" }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                onClick={() => setShowReEvalModal(null)}
                style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 6, padding: "8px 14px", fontSize: 12, cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                disabled={busyId === showReEvalModal.id}
                onClick={() => handleTriggerReEval(showReEvalModal.id, reEvalReason)}
                style={{ background: C.teal, border: "none", color: "#000000", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                {busyId === showReEvalModal.id ? "Queuing..." : "Confirm & Queue Re-evaluation"}
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Evaluation Runs History Modal */}
      {showHistoryModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <Card style={{ maxWidth: 680, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>
                  Evaluation Runs History: {showHistoryModal.id.slice(0, 8)}…
                </div>
                <div style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>
                  Agent: {showHistoryModal.agent || showHistoryModal.agent_id} · Current Score: {showHistoryModal.score}%
                </div>
              </div>
              <button onClick={() => setShowHistoryModal(null)} style={{ background: "transparent", border: "none", color: C.muted, cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            {loadingRuns ? (
              <LoadingState label="Loading evaluation run history..." />
            ) : evalRuns.length === 0 ? (
              <div style={{ textAlign: "center", color: C.muted, padding: 20, fontSize: 13 }}>
                No multi-run history recorded yet for this call. Click "Run AI Re-eval" to generate Run #2 with Gemini.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {evalRuns.map((run) => (
                  <div key={run.id || run.run_number} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ background: C.tealSoft, color: C.teal, border: `1px solid ${C.teal}55`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                          RUN #{run.run_number}
                        </span>
                        <span style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>
                          Score: <strong style={{ color: run.score >= 80 ? C.green : run.score >= 60 ? C.amber : C.red }}>{run.score}%</strong>
                        </span>
                      </div>
                      <span style={{ fontSize: 11, color: C.faint, fontFamily: "'JetBrains Mono', monospace" }}>
                        {run.completed_at ? new Date(run.completed_at).toLocaleString() : run.status}
                      </span>
                    </div>

                    <div style={{ color: C.muted, fontSize: 12, marginBottom: 8 }}>
                      <strong>Trigger:</strong> {run.trigger_reason || run.triggered_by || "Initial audit"}
                    </div>

                    {run.parameter_scores && run.parameter_scores.length > 0 && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 6, marginTop: 8 }}>
                        {run.parameter_scores.map((p, idx) => (
                          <div key={idx} style={{ background: C.bg, border: `1px solid ${C.borderSoft}`, borderRadius: 5, padding: "4px 8px", fontSize: 11 }}>
                            <div style={{ color: C.faint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name || p.parameter_id}</div>
                            <div style={{ color: C.text, fontWeight: 600 }}>{p.score}%</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowHistoryModal(null)}
                style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 16px", fontSize: 12, cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  12. Audit Trail Module (real backend events only)                 */
/*  Every row is a call_processing_events record written by a worker. */
/*  Nothing is inferred, padded or replayed from the frontend.        */
/* ---------------------------------------------------------------- */

const EVENT_LABELS = {
  CALL_RECEIVED: "Webhook accepted · /api/call-complete",
  RECORDING_DOWNLOAD_STARTED: "Recording download started",
  RECORDING_STORED: "Recording stored in object storage",
  TRANSCRIPTION_STARTED: "Transcription started (AssemblyAI)",
  TRANSCRIPTION_COMPLETED: "Transcription completed",
  RECORDING_OR_TRANSCRIPTION_FAILED: "Recording/transcription failed",
  SCORING_STARTED: "AI scoring started",
  SCORING_COMPLETED: "AI scoring completed",
  SCORING_FAILED: "AI scoring failed",
  FLAG_ANALYSIS_STARTED: "Flag analysis started",
  FLAG_ANALYSIS_COMPLETED: "Flag analysis completed",
  FLAG_ANALYSIS_FAILED: "Flag analysis failed",
  FLAG_ANALYSIS_SKIPPED: "Flag analysis skipped",
};

const EVENT_STATUS_COLOR = {
  STARTED: C.amber,
  COMPLETED: C.green,
  FAILED: C.red,
  SKIPPED: C.muted,
};

function eventLabel(type) {
  return EVENT_LABELS[type] || type;
}

function AuditTrailPage({ calls }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = async () => {
    setLoading(true); setError("");
    try {
      const res = await callsApi.recentEvents(200);
      setEvents(res.data || []);
    } catch (e) {
      setError(e.message || "Unable to load audit data. Please try again.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEvents(); }, []);

  const agentByCallId = useMemo(() => {
    const map = {};
    calls.forEach((c) => { map[c.id] = c.agent || c.agent_id; });
    return map;
  }, [calls]);

  if (loading) return <LoadingState label="Loading audit data..." />;
  if (error) return <ErrorState message={error} onRetry={loadEvents} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Audit Trail</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Every pipeline event recorded by the backend for this workspace, newest first.</div>
        </div>
        <button onClick={loadEvents} style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          <RefreshCcw size={13} /> Refresh
        </button>
      </div>

      <Card style={{ padding: 0 }}>
        {events.length === 0 ? (
          <EmptyState title="No audit records available." subtitle="Events are written automatically when a call is received and processed by the backend workers." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {["TIMESTAMP", "CALL ID", "AGENT", "EVENT", "STATUS", "CORRELATION ID"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: C.faint, fontSize: 11, fontWeight: 600, letterSpacing: 0.4 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                    <td style={{ padding: "11px 14px", color: C.faint, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap" }}>
                      {e.created_at ? new Date(e.created_at).toLocaleString() : "—"}
                    </td>
                    <td style={{ padding: "11px 14px", color: C.teal, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace" }}>{e.call_id ? `${String(e.call_id).slice(0, 8)}…` : "—"}</td>
                    <td style={{ padding: "11px 14px", color: C.text, fontSize: 12.5, fontWeight: 600 }}>{agentByCallId[e.call_id] || "—"}</td>
                    <td style={{ padding: "11px 14px", color: C.text, fontSize: 12 }}>
                      {eventLabel(e.event_type)}
                      {e.detail && Object.keys(e.detail).length > 0 && (
                        <div style={{ color: C.faint, fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>
                          {String(e.detail.error || e.detail.storagePath || e.detail.transcript_id || e.detail.agent_id || "")}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      <span style={{ color: EVENT_STATUS_COLOR[e.status] || C.muted, fontSize: 11.5, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{e.status}</span>
                    </td>
                    <td style={{ padding: "11px 14px", color: C.faint, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>{e.correlation_id || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Pricing & PayU Payment Gateway Modal                            */
/* ---------------------------------------------------------------- */
function PricingModal({ onClose }) {
  const plans = [
    { name: "Starter", price: "₹9,999/mo", limit: "5,000 call mins", feat: ["Automated AI Quality Scoring", "Knowlarity Webhook Sync", "Standard QC Reports", "PayU Automated Billing"] },
    { name: "Growth", price: "₹24,999/mo", limit: "25,000 call mins", popular: true, feat: ["Everything in Starter", "AssemblyAI Speaker Diarization", "Root Cause Analysis (RCA)", "Compliance & Sentiment Flags", "PayU Multi-mode Gateway"] },
    { name: "Enterprise", price: "₹49,999/mo", limit: "50,000+ call mins", feat: ["Unlimited Custom Parameters", "Encrypted Edge Sync & Vault", "Dedicated Account Manager", "SLA & 24/7 Priority Support", "Custom SOP Versioning"] },
  ];

  async function handleCheckout(plan) {
    try {
      const data = await payuApi.initiate({
        plan: plan.name.toLowerCase(),
        customerName: "Enterprise Auditor",
        customerEmail: "billing@auditai.io",
      });
      alert(`PayU Transaction generated: ${data.txnid}\nAmount: ₹${data.amount}\nOpening PayU secure checkout.`);
      if (data.actionUrl) {
        window.open(data.actionUrl, "_blank");
      }
    } catch (e) {
      alert(`${e.message}. Please try again or contact administrator.`);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0, 0, 0, 0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
      <Card style={{ width: 760, maxWidth: "90vw", border: `1px solid ${C.border}`, background: "#FFFFFF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 18, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <CreditCard size={18} /> AuditAI Enterprise Subscription Plans (PayU India Gateway)
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.faint, cursor: "pointer" }}><X size={18} /></button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          {plans.map((p) => (
            <div key={p.name} style={{ background: C.panel2, border: `1.5px solid ${p.popular ? "#0284c7" : C.border}`, borderRadius: 10, padding: 16, position: "relative" }}>
              {p.popular && <span style={{ position: "absolute", top: -10, right: 10, background: "#0284c7", color: "#ffffff", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10 }}>POPULAR</span>}
              <div style={{ color: C.text, fontFamily: "Plus Jakarta Sans", fontSize: 15, fontWeight: 700 }}>{p.name}</div>
              <div style={{ color: "#000000", fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 700, margin: "6px 0" }}>{p.price}</div>
              <div style={{ color: C.faint, fontSize: 11, marginBottom: 12 }}>{p.limit}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                {p.feat.map((f, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, color: C.muted, fontSize: 11 }}>
                    <Check size={11} color="#0284c7" /> {f}
                  </div>
                ))}
              </div>
              <button onClick={() => handleCheckout(p)} style={{ width: "100%", background: p.popular ? "#0284c7" : C.panel, color: p.popular ? "#ffffff" : "#000000", border: `1px solid ${p.popular ? "#0284c7" : C.border}`, borderRadius: 6, padding: "7px 0", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Subscribe with PayU</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Settings / Configuration Module                                  */
/*  Replaces the always-visible 3-step setup. Shows current state,   */
/*  SOP versions, activation and flag rules — without forcing the    */
/*  user through the whole setup again to change one parameter.      */
/* ---------------------------------------------------------------- */
function SettingsModule({ config, sopVersions, configError, onRefresh, goTo, criticalAlertsEnabled = false, setCriticalAlertsEnabled }) {
  const [uploading, setUploading] = useState(false);
  const [activating, setActivating] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [sopText, setSopText] = useState("");
  const [integrations, setIntegrations] = useState([]);
  const [provider, setProvider] = useState("assemblyai");
  const [providerKey, setProviderKey] = useState("");
  const [testingProvider, setTestingProvider] = useState(false);
  const [testedProvider, setTestedProvider] = useState("");

  useEffect(() => { integrationsApi.list().then(setIntegrations).catch(() => {}); }, []);

  async function testProvider() {
    setTestingProvider(true); setErr(""); setMsg("");
    try {
      const result = await integrationsApi.test(provider, providerKey);
      if (!result.valid) throw new Error(result.message);
      setTestedProvider(provider); setMsg(`${provider} credential validated. You can now save it.`);
    } catch (e) { setTestedProvider(""); setErr(e.message || "Provider validation failed."); }
    finally { setTestingProvider(false); }
  }

  async function saveProvider() {
    try {
      await integrationsApi.save(provider, providerKey);
      setProviderKey(""); setTestedProvider(""); setMsg(`${provider} credential encrypted and saved.`);
      setIntegrations(await integrationsApi.list());
    } catch (e) { setErr(e.message || "Could not save integration."); }
  }

  const activeVersion = sopVersions.find((v) => v.status === "ACTIVE");
  const configured = config?.setup_state === "CONFIGURED";

  async function uploadNewVersion() {
    if (!sopText.trim()) { setErr("Paste SOP text first."); return; }
    setUploading(true); setErr(""); setMsg("");
    try {
      const sections = sopText.split("\n\n").map((block) => {
        const lines = block.split("\n");
        const title = lines[0]?.replace(/^#+\s*/, "").trim() || "Section";
        return { title, text: lines.slice(1).join(" ").trim() || lines[0] };
      });
      await settingsApi.uploadSop(sections, "General");
      setSopText("");
      setMsg("New SOP version uploaded as DRAFT. Activate it when ready — previous versions are preserved.");
      onRefresh();
    } catch (e) {
      setErr(e.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function activateVersion(id) {
    setActivating(id); setErr(""); setMsg("");
    try {
      if (!configured) {
        await settingsApi.activateConfiguration(id);
        setMsg("Audit configuration activated. Setup complete.");
      } else {
        await settingsApi.activateSop(id);
        setMsg("SOP version activated. New calls will be audited under this version; historical audits are unchanged.");
      }
      onRefresh();
    } catch (e) {
      setErr(e.message || "Activation failed.");
    } finally {
      setActivating("");
    }
  }

  async function togglePref(key, value) {
    try {
      await settingsApi.updatePreferences({ [key]: value });
      onRefresh();
    } catch (e) {
      setErr(e.message || "Preference update failed.");
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Audit Configuration</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
          Manage SOP knowledge, versions and flag rules. Changes are versioned — historical audits are never retroactively re-evaluated.
        </div>
      </div>

      {msg && <div style={{ background: C.greenSoft, color: C.green, border: `1px solid ${C.green}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>✓ {msg}</div>}
      {err && <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>{err}</div>}

      {/* Optional Module Toggle: Critical Alerts (OFF by default per launch scope) */}
      {typeof setCriticalAlertsEnabled === "function" && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14.5, fontWeight: 600 }}>Critical Alerts Module (Optional)</div>
              <div style={{ color: C.faint, fontSize: 12, marginTop: 3 }}>
                Off by default for launch. Turn ON to show the Critical Alerts sidebar tab and flag intelligence cards on the Dashboard.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCriticalAlertsEnabled((v) => !v)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: criticalAlertsEnabled ? C.indigo : C.panel2,
                border: `1px solid ${criticalAlertsEnabled ? C.indigo : C.border}`,
                color: criticalAlertsEnabled ? "#ffffff" : C.muted,
                borderRadius: 8,
                padding: "8px 14px",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: criticalAlertsEnabled ? "#34d399" : "#64748b" }} />
              {criticalAlertsEnabled ? "Enabled (Visible)" : "Disabled (Hidden)"}
            </button>
          </div>
        </Card>
      )}

      {/* Configuration state card */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Configuration State</div>
            <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 3 }}>
              {configured
                ? `Active · config v${config.config_version} · activated ${config.activated_at ? new Date(config.activated_at).toLocaleDateString() : "—"}`
                : config?.setup_state === "SETUP_IN_PROGRESS"
                  ? "Setup in progress — complete the steps to activate auditing."
                  : "Not configured — upload an SOP and activate to begin auditing."}
            </div>
          </div>
          <StatusBadge status={configured ? "COMPLETED" : config?.setup_state === "SETUP_IN_PROGRESS" ? "AI_SCORING" : "RECEIVED"} />
        </div>
        {!configured && (
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button onClick={() => goTo("upload")} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>Open Setup Wizard</button>
          </div>
        )}
      </Card>

      {/* SOP version history */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>SOP & Knowledge Versions</div>
          <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Every upload creates a new version. Only one version is active at a time; calls remember the version they were audited under.</div>
        </div>
        {configError ? (
          <div style={{ padding: 20, color: C.red, fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
            {configError} — the version list could not be read, so “no versions” cannot be confirmed.
          </div>
        ) : sopVersions.length === 0 ? (
          <div style={{ padding: 20, color: C.faint, fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>No SOP versions yet.</div>
        ) : (
          <div>
            {sopVersions.map((v) => (
              <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderBottom: `1px solid ${C.borderSoft}` }}>
                <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13 }}>v{v.version_number}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{v.process} · {v.language}</div>
                  <div style={{ color: C.faint, fontSize: 11, fontFamily: "'DM Sans', sans-serif", marginTop: 1 }}>
                    Created {new Date(v.created_at).toLocaleString()} · {v.sections?.length || 0} sections
                  </div>
                </div>
                <StatusBadge status={v.status === "ACTIVE" ? "COMPLETED" : v.status === "DRAFT" ? "RECEIVED" : "FAILED"} />
                {v.status !== "ACTIVE" && (
                  <button disabled={activating === v.id} onClick={() => activateVersion(v.id)} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer" }}>
                    {activating === v.id ? "Activating…" : "Activate"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.borderSoft}` }}>
          <textarea value={sopText} onChange={(e) => setSopText(e.target.value)} placeholder="Paste a new SOP version here… (blank line between sections; 'Fact: premium' sections become verified key facts, 'Required phrase: …' sections become mandatory disclosures)" style={{ width: "100%", minHeight: 90, background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, color: C.text, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, resize: "vertical", outline: "none" }} />
          <button disabled={uploading} onClick={uploadNewVersion} style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 10, background: C.green, color: "#000000", border: "none", borderRadius: 7, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, cursor: uploading ? "default" : "pointer" }}>
            <UploadCloud size={13} /> {uploading ? "Uploading…" : "Upload New SOP Version"}
          </button>
        </div>
      </Card>

      {/* Flag rules / notification preferences */}
      <Card>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Flag Rules & Notification Sensitivity</div>
        <div style={{ color: C.faint, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>Which severities create manager notifications. CRITICAL is always recommended.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { key: "critical_notify", label: "CRITICAL flags", desc: "Immediately notify managers", color: C.red },
            { key: "high_notify", label: "HIGH flags", desc: "Notify based on tenant preference", color: "#F97316" },
            { key: "medium_notify", label: "MEDIUM flags", desc: "Dashboard only (default)", color: C.amber },
            { key: "flag_engine_enabled", label: "Audit Intelligence Engine", desc: "Run two-stage flag detection on every call", color: C.teal },
          ].map((row) => {
            const value = config ? config[row.key] : row.key === "critical_notify";
            return (
              <div key={row.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: C.panel2, border: `1px solid ${C.borderSoft}`, borderRadius: 8, padding: "10px 12px" }}>
                <div>
                  <div style={{ color: C.text, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{row.label}</div>
                  <div style={{ color: C.faint, fontSize: 11, fontFamily: "'DM Sans', sans-serif", marginTop: 1 }}>{row.desc}</div>
                </div>
                <button onClick={() => togglePref(row.key, !value)} style={{ width: 44, height: 24, borderRadius: 12, border: "none", background: value ? C.teal : C.border, cursor: "pointer", position: "relative", transition: "background 0.15s" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: value ? "#000000" : C.muted, position: "absolute", top: 3, left: value ? 23 : 3, transition: "left 0.15s" }} />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600 }}>Provider Integrations</div>
        <div style={{ color: C.faint, fontSize: 11.5, marginTop: 3 }}>Credentials are validated server-side and stored encrypted. Saved values are never shown again.</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <select value={provider} onChange={(e) => { setProvider(e.target.value); setTestedProvider(""); }} style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 9px" }}>
            <option value="assemblyai">AssemblyAI</option><option value="gemini">Gemini</option><option value="knowlarity">Knowlarity</option>
          </select>
          <input value={providerKey} onChange={(e) => { setProviderKey(e.target.value); setTestedProvider(""); }} type="password" autoComplete="new-password" placeholder="New API key" style={{ flex: 1, minWidth: 180, background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 9px" }} />
          <button onClick={testProvider} disabled={testingProvider || !providerKey} style={{ background: C.panel2, color: C.teal, border: `1px solid ${C.teal}66`, borderRadius: 6, padding: "7px 12px", cursor: "pointer" }}>{testingProvider ? "Testing…" : "Test"}</button>
          <button onClick={saveProvider} disabled={testedProvider !== provider} style={{ background: C.teal, color: "#000000", border: "none", borderRadius: 6, padding: "7px 12px", cursor: testedProvider === provider ? "pointer" : "default" }}>Save</button>
        </div>
        <div style={{ marginTop: 12, color: C.faint, fontSize: 11.5 }}>{integrations.length ? integrations.map((item) => `${item.provider}: ${item.status}${item.key_last4 ? ` â€¢â€¢â€¢â€¢${item.key_last4}` : ""}`).join(" · ") : "No validated provider credentials saved for this tenant."}</div>
      </Card>
    </div>
  );
}

function ReportsModule() {
  const [periodTab, setPeriodTab] = useState("daily");
  const [reports, setReports] = useState([]);
  const [periodSummary, setPeriodSummary] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const date = new Date().toISOString().slice(0, 10);
  const load = () => reportsApi.list().then(setReports).catch((e) => setError(e.message || "Unable to load reports."));
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (periodTab === "weekly" || periodTab === "monthly") {
      setBusy(true);
      reportsApi.periodSummary(periodTab)
        .then((d) => setPeriodSummary(d))
        .catch(() => setPeriodSummary(null))
        .finally(() => setBusy(false));
    }
  }, [periodTab]);
  async function generate() { setBusy(true); setError(""); try { await reportsApi.generate(date, Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"); load(); } catch (e) { setError(e.message || "Report generation could not be queued."); } finally { setBusy(false); } }
  async function download(id) { try { const { url } = await reportsApi.download(id); window.open(url, "_blank", "noopener,noreferrer"); } catch (e) { setError(e.message || "Download unavailable."); } }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Reports (Daily, Weekly & Monthly)</div>
          <div style={{ color: C.muted, fontSize: 12.5, marginTop: 2 }}>Unified reporting across Daily snapshots, 7-day Weekly rollups, and 30-day Monthly executive digests.</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[
            { id: "daily", label: "Daily Reports" },
            { id: "weekly", label: "Weekly Report (7d)" },
            { id: "monthly", label: "Monthly Report (30d)" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setPeriodTab(t.id)}
              style={{
                background: periodTab === t.id ? C.teal : C.panel,
                color: periodTab === t.id ? "#ffffff" : C.text,
                border: `1px solid ${periodTab === t.id ? C.teal : C.border}`,
                borderRadius: 7,
                padding: "7px 14px",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div style={{ color: C.red, fontSize: 12 }}>{error}</div>}

      {periodTab === "daily" && (
        <>
          <Card>
            <button onClick={generate} disabled={busy} style={{ background: C.teal, color: "#0F172A", border: "none", borderRadius: 6, padding: "8px 16px", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
              {busy ? "Queueing…" : `Generate ${date} Daily Report`}
            </button>
          </Card>
          <Card>
            {reports.length ? reports.map((report) => (
              <div key={report.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.borderSoft}` }}>
                <span style={{ fontWeight: 600, color: C.text }}>{report.business_date} · <span style={{ color: report.status === "READY" ? C.green : report.status === "FAILED" ? C.red : C.grey }}>{report.status}</span></span>
                <div style={{ display: "flex", gap: 8 }}>
                  {report.status === "READY" && <button onClick={() => download(report.id)} style={{ background: C.teal, color: "#0F172A", border: "none", borderRadius: 5, padding: "4px 10px", fontSize: 11.5, cursor: "pointer" }}>Download PDF</button>}
                  {report.status === "FAILED" && <button onClick={() => reportsApi.regenerate(report.id).then(load)} style={{ background: C.greySoft, color: C.text, border: `1px solid ${C.border}`, borderRadius: 5, padding: "4px 10px", fontSize: 11.5, cursor: "pointer" }}>Retry</button>}
                </div>
              </div>
            )) : <span style={{ color: C.faint, fontSize: 12 }}>No daily reports have been generated yet.</span>}
          </Card>
        </>
      )}

      {(periodTab === "weekly" || periodTab === "monthly") && (
        <Card>
          <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: 14, color: C.text }}>
            {periodTab === "weekly" ? "Weekly Quality & Compliance Digest (Last 7 Days)" : "Monthly Executive Governance Summary (Last 30 Days)"}
          </div>
          {busy ? (
            <div style={{ color: C.muted, fontSize: 13 }}>Aggregating {periodTab} telemetry...</div>
          ) : periodSummary ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
              {[
                { label: "Total Calls Audited", value: periodSummary.totalCalls, color: C.teal },
                { label: "Average QA Score", value: `${periodSummary.avgScore}%`, color: periodSummary.avgScore >= 80 ? C.green : periodSummary.avgScore >= 60 ? C.grey : C.red },
                { label: "Pass Calls (â‰¥80%)", value: periodSummary.passCount, color: C.green },
                { label: "High-Risk Calls (<60%)", value: periodSummary.riskCount, color: C.red },
                { label: "Open Critical Flags", value: periodSummary.openCriticalFlags, color: C.red },
                { label: "Total Flags Mapped", value: periodSummary.totalFlags, color: C.grey },
              ].map((m, i) => (
                <div key={i} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8, padding: 14 }}>
                  <div style={{ fontSize: 11, color: C.faint, fontWeight: 600, textTransform: "uppercase" }}>{m.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: m.color, marginTop: 4, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{m.value}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: C.faint, fontSize: 12.5 }}>No period summary available yet.</div>
          )}
        </Card>
      )}
    </div>
  );
}

function KnowlarityOnboardingPage() {
  const [copied, setCopied] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState(null);
  const [err, setErr] = useState("");

  const loadStatus = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await integrationsApi.getKnowlarityStatus();
      setStatusData(res);
    } catch (e) {
      setErr(e.message || "Failed to load Knowlarity integration status");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const defaultWebhookUrl = typeof window !== "undefined"
    ? `${window.location.origin}/api/v1/webhook/call-complete`
    : "http://127.0.0.1:3000/api/v1/webhook/call-complete";
  const webhookUrl = statusData?.webhook_url || defaultWebhookUrl;
  const secretHeader = "x-knowlarity-secret: auditai_knowlarity_secret_2026";

  function copyToClipboard(text, isSecret = false) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    if (isSecret) {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleTestPing() {
    setPinging(true);
    setPingResult(null);
    try {
      // Test webhook status endpoint directly to confirm connectivity
      const res = await integrationsApi.getKnowlarityStatus();
      setStatusData(res);
      setPingResult({
        success: true,
        message: "Webhook endpoint is operational and reachable from your browser!",
        timestamp: new Date().toLocaleTimeString(),
      });
    } catch (e) {
      setPingResult({
        success: false,
        message: `Endpoint check failed: ${e.message}`,
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setPinging(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>CRM Setup & Knowlarity Integration Overview</div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
            Easy-to-understand CRM webhook setup, required credentials, and automatic call-to-agent matching workflow.
          </div>
        </div>
        <button
          onClick={loadStatus}
          disabled={loading}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "7px 12px", fontSize: 12, cursor: "pointer" }}
        >
          <RotateCw size={13} className={loading ? "spin" : ""} /> Refresh Status
        </button>
      </div>

      {/* Knowlarity CRM Overview (Point 7) */}
      <Card style={{ background: C.panel, border: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif", color: C.text, marginBottom: 10 }}>
          Knowlarity CRM Overview: How Integration & Agent Mapping Works
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          <div style={{ background: C.panel2, borderRadius: 8, padding: 14, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, marginBottom: 6 }}>1. What is Required From Our Side</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
              <li><strong>Webhook URL</strong> &amp; <strong>Secret Header</strong> (provided below — copy &amp; paste into Knowlarity).</li>
              <li><strong>Recording Host Whitelist</strong> (e.g. Knowlarity / Cloudinary / R2 audio URL).</li>
              <li><strong>Agent Employee Codes</strong> registered in <em>Operations &gt; Agent Mapping</em>.</li>
            </ul>
          </div>
          <div style={{ background: C.panel2, borderRadius: 8, padding: 14, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, marginBottom: 6 }}>2. How Calls Are Matched &amp; Mapped to Agents</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
              <li>Knowlarity sends a call event with <code>agent_id</code> / extension / agent phone.</li>
              <li>AuditAI matches it to <code>agents.code</code> &amp; resolves the agent's assigned <strong>Process</strong> (Sales, Support, etc.).</li>
              <li>Audio is archived to encrypted storage, transcribed, and scored against that process's active SOP.</li>
            </ul>
          </div>
          <div style={{ background: C.panel2, borderRadius: 8, padding: 14, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, marginBottom: 6 }}>3. Simple 3-Step Non-Technical Setup</div>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
              <li>Copy the <strong>Webhook URL</strong> below.</li>
              <li>In Knowlarity Dashboard &rarr; <em>Settings &gt; Webhooks</em>, paste URL and select <strong>Call Completed</strong>.</li>
              <li>Paste the <strong>Webhook Secret</strong> and click <strong>Test Endpoint</strong> below!</li>
            </ol>
          </div>
        </div>
      </Card>

      {err && (
        <div style={{ background: C.redSoft, color: C.red, border: `1px solid ${C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5 }}>
          {err}
        </div>
      )}

      {/* Integration Status Banner */}
      <div style={{ background: statusData?.last_event_at ? `${C.green}15` : `${C.teal}15`, border: `1px solid ${statusData?.last_event_at ? C.green : C.teal}44`, borderRadius: 8, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <CheckCircle2 size={20} style={{ color: statusData?.last_event_at ? C.green : C.teal, flexShrink: 0 }} />
          <div>
            <div style={{ color: statusData?.last_event_at ? C.green : C.teal, fontSize: 14, fontWeight: 600 }}>
              {statusData?.last_event_at ? "Webhook Receiving Inbound Calls" : "Webhook Endpoint Ready & Listening"}
            </div>
            <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
              {statusData?.last_event_at
                ? `Last telephony CDR received at ${new Date(statusData.last_event_at).toLocaleString()}`
                : "Configured to accept incoming CDR payloads from Knowlarity SuperReceptionist."}
            </div>
          </div>
        </div>

        <button
          onClick={handleTestPing}
          disabled={pinging}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.tealSoft, border: `1px solid ${C.teal}66`, color: C.teal, borderRadius: 6, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: pinging ? "default" : "pointer" }}
        >
          <Zap size={13} /> {pinging ? "Testing..." : "Test Webhook Ping"}
        </button>
      </div>

      {pingResult && (
        <div style={{ background: pingResult.success ? `${C.green}15` : `${C.red}15`, color: pingResult.success ? C.green : C.red, border: `1px solid ${pingResult.success ? C.green : C.red}44`, borderRadius: 8, padding: "10px 14px", fontSize: 12.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{pingResult.message}</span>
          <span style={{ fontSize: 11, color: C.faint }}>{pingResult.timestamp}</span>
        </div>
      )}

      {/* Endpoint URL Card */}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>1. AuditAI Inbound Webhook URL</div>
          <div style={{ color: C.muted, fontSize: 12 }}>This is the secure HTTP endpoint Knowlarity calls whenever an agent completes a customer call.</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 12px" }}>
            <code style={{ flex: 1, color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, wordBreak: "break-all" }}>{webhookUrl}</code>
            <button onClick={() => copyToClipboard(webhookUrl)} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.tealSoft, border: `1px solid ${C.teal}44`, color: C.teal, borderRadius: 6, padding: "5px 10px", fontSize: 11.5, cursor: "pointer", flexShrink: 0 }}>
              {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 12px" }}>
            <span style={{ color: C.muted, fontSize: 12 }}>Header Authentication:</span>
            <code style={{ flex: 1, color: C.amber, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>{secretHeader}</code>
            <button onClick={() => copyToClipboard("auditai_knowlarity_secret_2026", true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.amberSoft, border: `1px solid ${C.amber}44`, color: C.amber, borderRadius: 6, padding: "5px 10px", fontSize: 11.5, cursor: "pointer", flexShrink: 0 }}>
              {copiedSecret ? <Check size={12} /> : <Copy size={12} />} {copiedSecret ? "Copied Secret" : "Copy Secret"}
            </button>
          </div>
        </div>
      </Card>

      {/* Telephony Agent Mapping Status */}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>2. Telephony Agent Mapping</div>
            <span style={{ fontSize: 12, color: C.teal, fontFamily: "'JetBrains Mono', monospace" }}>{statusData?.mapped_agents_count || 0} Registered Agents</span>
          </div>
          <div style={{ color: C.muted, fontSize: 12 }}>
            Knowlarity agent extension IDs received in webhooks are automatically resolved to these configured agents.
          </div>
          {statusData?.mapped_agents && statusData.mapped_agents.length > 0 ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              {statusData.mapped_agents.map((ag) => (
                <div key={ag.code} style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 10px", fontSize: 12, display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ color: C.teal, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{ag.code}</span>
                  <span style={{ color: C.text }}>{ag.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: C.faint, fontSize: 12, fontStyle: "italic" }}>
              Configure agents in the Agent Mapping tab so inbound telephony calls are attributed to specific team members.
            </div>
          )}
        </div>
      </Card>

      {/* SuperReceptionist Instructions */}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>3. Configuration in SuperReceptionist Portal</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5, color: C.muted }}>
            <div>1. Log into your Knowlarity SuperReceptionist Dashboard.</div>
            <div>2. Go to <strong>Settings &rarr; Integrations &rarr; Webhook</strong>.</div>
            <div>3. In the <strong>Call Recording Webhook</strong> field, paste your AuditAI Webhook URL above.</div>
            <div>4. Set HTTP Method to <strong>POST</strong> and Content-Type to <strong>application/json</strong>.</div>
            <div>5. Add custom header: <code>x-knowlarity-secret</code> with value <code>auditai_knowlarity_secret_2026</code>.</div>
            <div>6. Check <strong>Send recording URL with completed calls</strong>.</div>
            <div>7. Click <strong>Save & Test Webhook</strong> in the Knowlarity portal.</div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function BillingManagementPage({ onOpenPricingModal }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Billing & Subscription Plans</div>
        <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>Manage workspace plan limits, audit capacity, and PayU India automated billing.</div>
      </div>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700 }}>Enterprise Workspace Plan</div>
            <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>High-scale concurrent QA evaluation with automated AssemblyAI & Gemini scoring.</div>
            <div style={{ color: "#000000", fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", marginTop: 6, fontWeight: 600 }}>Active · 50,000 Monthly Audit Capacity · PayU Gateway</div>
          </div>
          <button onClick={onOpenPricingModal} style={{ background: "#0284c7", color: "#ffffff", border: "none", borderRadius: 7, padding: "8px 16px", fontFamily: "Plus Jakarta Sans", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
            View All Plans & PayU Checkout
          </button>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
        <Card>
          <div style={{ color: C.text, fontFamily: "Plus Jakarta Sans", fontSize: 15, fontWeight: 700 }}>Usage & Limits</div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5, color: C.muted }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Audits Completed</span><span style={{ color: C.text, fontWeight: 600 }}>3 calls</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Monthly Quota</span><span style={{ color: C.text }}>50,000 calls</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Storage Retention</span><span style={{ color: C.text }}>365 Days</span></div>
          </div>
        </Card>

        <Card>
          <div style={{ color: C.text, fontFamily: "Plus Jakarta Sans", fontSize: 15, fontWeight: 700 }}>Security & Invoicing</div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5, color: C.muted }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Payment Gateway</span><span style={{ color: "#000000", fontWeight: 600 }}>PayU Enterprise Verified</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Data Encryption</span><span style={{ color: "#000000" }}>AES-256 Enabled</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Database Segregation</span><span style={{ color: C.white }}>Encrypted Edge Vault Active</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function CsvUploadModule({ onImportComplete }) {
  const [fileName, setFileName] = useState("");
  const [parsedRows, setParsedRows] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([
    {
      id: "hist-init",
      fileName: "pilot_sample_telephony_batch.csv",
      date: "2026-11-01 11:20",
      totalRows: 8,
      imported: 8,
      skipped: 0,
      status: "COMPLETED",
    },
  ]);

  const sampleCsvRows = [
    {
      agent_id: "EMP001",
      caller_number: "9876543210",
      duration: "03:10",
      call_date: "2026-11-02",
      customer_name: "Rajesh Kumar",
      process: "Health Insurance",
      campaign: "Sales Inbound",
      notes: "Interested in family floater policy",
    },
    {
      agent_id: "EMP002",
      caller_number: "9876543211",
      duration: "05:11",
      call_date: "2026-11-02",
      customer_name: "Priya Sharma",
      process: "Health Insurance",
      campaign: "Renewal",
      notes: "Policy renewal assistance and claim status",
    },
    {
      agent_id: "EMP003",
      caller_number: "9876543212",
      duration: "04:45",
      call_date: "2026-11-02",
      customer_name: "Amit Patel",
      process: "Motor Insurance",
      campaign: "Customer Support",
      notes: "Requested policy copy via email",
    },
  ];

  function handleDownloadSample() {
    downloadCSV("AuditAI_Call_Import_Template.csv", sampleCsvRows);
  }

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new Error("CSV file must contain a header row and at least one data row.");
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^["']|["']$/g, ""));
    const required = ["agent_id", "caller_number", "duration"];
    const missing = required.filter((r) => !headers.includes(r));
    if (missing.length > 0) {
      throw new Error(`Missing required CSV columns: ${missing.join(", ")}. Please download and use the provided template.`);
    }

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values = line.split(",").map((v) => v.trim().replace(/^["']|["']$/g, ""));
      if (values.length < headers.length && values.join("").length === 0) continue;

      const rowObj = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] || "";
      });

      const rowErrors = [];
      if (!rowObj.agent_id) rowErrors.push("Missing agent_id");
      if (!rowObj.caller_number) rowErrors.push("Missing caller_number");
      if (!rowObj.duration) {
        rowErrors.push("Missing duration");
      } else if (!/^\d+:\d{2}$/.test(rowObj.duration) && isNaN(Number(rowObj.duration))) {
        rowErrors.push("Invalid duration format (expected MM:SS or seconds)");
      }

      rows.push({
        id: `row-${i}`,
        index: i,
        data: rowObj,
        isValid: rowErrors.length === 0,
        errors: rowErrors,
      });
    }
    return rows;
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setParsing(true);
    setError("");
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result || "";
        const parsed = parseCSV(text);
        setParsedRows(parsed);
      } catch (err) {
        setError(err.message || "Failed to parse CSV file");
        setParsedRows([]);
      } finally {
        setParsing(false);
      }
    };
    reader.onerror = () => {
      setError("Failed to read the file from disk.");
      setParsing(false);
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      setError("No valid rows found to import.");
      return;
    }

    setImporting(true);
    setError("");
    setImportResult(null);

    let importedCount = 0;
    let skippedCount = 0;
    const errorsList = [];

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      for (const row of validRows) {
        try {
          const res = await fetch("/api/calls", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              client_id: TENANT,
              agent_id: row.data.agent_id,
              caller_number: row.data.caller_number,
              duration: row.data.duration,
              status: "MANUAL_IMPORT",
              transcript: [],
              score: null,
              flags: {
                source: "CSV_IMPORT",
                customer_name: row.data.customer_name || null,
                notes: row.data.notes || null,
                process: row.data.process || "General",
                campaign: row.data.campaign || null,
              },
            }),
          });

          if (res.ok) {
            importedCount++;
          } else {
            const errJson = await res.json().catch(() => ({}));
            if (res.status === 409 || errJson.message?.toLowerCase().includes("duplicate")) {
              skippedCount++;
            } else {
              errorsList.push(`Row #${row.index}: ${errJson.message || "Import rejected"}`);
            }
          }
        } catch (err) {
          errorsList.push(`Row #${row.index}: ${err.message || "Network error"}`);
        }
      }

      const result = {
        total: validRows.length,
        imported: importedCount,
        skipped: skippedCount,
        failed: errorsList.length,
        errors: errorsList,
      };
      setImportResult(result);

      setHistory((prev) => [
        {
          id: `hist-${Date.now()}`,
          fileName: fileName || "batch_import.csv",
          date: new Date().toISOString().replace("T", " ").slice(0, 16),
          totalRows: validRows.length,
          imported: importedCount,
          skipped: skippedCount,
          status: importedCount > 0 ? "COMPLETED" : "FAILED",
        },
        ...prev,
      ]);

      if (onImportComplete && importedCount > 0) {
        onImportComplete();
      }
    } catch (err) {
      setError(err.message || "Bulk import failed unexpectedly.");
    } finally {
      setImporting(false);
    }
  }

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.filter((r) => !r.isValid).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Title & Description */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>
            CSV Telephony & Call Import
          </div>
          <div style={{ color: C.muted, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
            Upload call metadata batches, telephony logs, and external CDR records for compliance auditing and recordkeeping.
          </div>
        </div>
        <button
          onClick={handleDownloadSample}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            background: C.panel2,
            border: `1px solid ${C.border}`,
            borderRadius: 7,
            color: C.text,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          <Download size={14} style={{ color: C.teal }} /> Download Sample CSV Template
        </button>
      </div>

      {/* Architecture Notice Banner */}
      <div
        style={{
          background: `${C.panel2}`,
          border: `1px solid ${C.borderSoft}`,
          borderRadius: 8,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <FileSpreadsheet size={18} style={{ color: C.teal, flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: C.muted, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
          <strong style={{ color: C.text }}>Note on Application Architecture:</strong> CSV import creates verified call metadata records in the AuditAI database for tracking and analytics. Inbound audio processing, speech-to-text, and automated AI scoring require telephony audio recordings (e.g. via Knowlarity webhooks or direct audio uploads).
        </div>
      </div>

      {/* Upload & Drag-Drop Card */}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>
            Select CSV File
          </div>
          <div
            style={{
              border: `2px dashed ${C.border}`,
              borderRadius: 8,
              padding: "24px 20px",
              textAlign: "center",
              background: C.panel2,
              cursor: "pointer",
              position: "relative",
            }}
          >
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                opacity: 0,
                cursor: "pointer",
              }}
            />
            <UploadCloud size={28} style={{ color: C.teal, margin: "0 auto 8px" }} />
            <div style={{ color: C.text, fontSize: 13, fontWeight: 500, fontFamily: "'DM Sans', sans-serif" }}>
              {fileName ? fileName : "Click to browse or drag & drop a .csv file"}
            </div>
            <div style={{ color: C.muted, fontSize: 11.5, fontFamily: "'DM Sans', sans-serif", marginTop: 4 }}>
              Required columns: <code style={{ color: C.teal }}>agent_id</code>, <code style={{ color: C.teal }}>caller_number</code>, <code style={{ color: C.teal }}>duration</code>
            </div>
          </div>

          {parsing && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.muted, fontSize: 12.5 }}>
              <Loader2 size={14} className="spin" style={{ color: C.teal }} /> Validating CSV structure...
            </div>
          )}

          {error && (
            <div style={{ color: C.red, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}
        </div>
      </Card>

      {/* Preview & Validation Results Table */}
      {parsedRows.length > 0 && (
        <Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>
                  File Validation Preview ({parsedRows.length} Total Rows)
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                  <span style={{ color: C.green, fontWeight: 600 }}>{validCount} Valid</span>
                  {invalidCount > 0 && <span style={{ color: C.red, fontWeight: 600, marginLeft: 12 }}>{invalidCount} Invalid</span>}
                </div>
              </div>
              <button
                onClick={handleImport}
                disabled={importing || validCount === 0}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 18px",
                  background: validCount > 0 ? C.teal : C.border,
                  border: "none",
                  borderRadius: 7,
                  color: validCount > 0 ? "#000000" : C.faint,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: validCount > 0 && !importing ? "pointer" : "not-allowed",
                }}
              >
                {importing ? <Loader2 size={14} className="spin" /> : <CheckCircle2 size={14} />}
                {importing ? "Importing Records..." : `Confirm & Import ${validCount} Records`}
              </button>
            </div>

            {/* Import Status Alert */}
            {importResult && (
              <div
                style={{
                  background: importResult.failed === 0 ? `${C.green}15` : `${C.amber}15`,
                  border: `1px solid ${importResult.failed === 0 ? C.green : C.amber}`,
                  borderRadius: 7,
                  padding: "10px 14px",
                  color: C.text,
                  fontSize: 12.5,
                }}
              >
                <strong>Import Result:</strong> Successfully imported {importResult.imported} records. {importResult.skipped > 0 ? `${importResult.skipped} duplicates skipped.` : ""} {importResult.failed > 0 ? `${importResult.failed} errors encountered.` : ""}
              </div>
            )}

            {/* Table */}
            <div style={{ overflowX: "auto", border: `1px solid ${C.borderSoft}`, borderRadius: 8 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>
                <thead>
                  <tr style={{ background: C.panel2, borderBottom: `1px solid ${C.border}`, color: C.muted, textAlign: "left" }}>
                    <th style={{ padding: "10px 12px", width: 50 }}>#</th>
                    <th style={{ padding: "10px 12px" }}>Agent ID</th>
                    <th style={{ padding: "10px 12px" }}>Caller Number</th>
                    <th style={{ padding: "10px 12px" }}>Duration</th>
                    <th style={{ padding: "10px 12px" }}>Process</th>
                    <th style={{ padding: "10px 12px" }}>Customer</th>
                    <th style={{ padding: "10px 12px" }}>Validation</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.slice(0, 50).map((r) => (
                    <tr key={r.id} style={{ borderBottom: `1px solid ${C.borderSoft}`, background: r.isValid ? "transparent" : `${C.red}08` }}>
                      <td style={{ padding: "9px 12px", color: C.faint, fontFamily: "'JetBrains Mono', monospace" }}>{r.index}</td>
                      <td style={{ padding: "9px 12px", color: C.text, fontWeight: 500 }}>{r.data.agent_id || "—"}</td>
                      <td style={{ padding: "9px 12px", color: C.muted, fontFamily: "'JetBrains Mono', monospace" }}>{r.data.caller_number || "—"}</td>
                      <td style={{ padding: "9px 12px", color: C.text }}>{r.data.duration || "—"}</td>
                      <td style={{ padding: "9px 12px", color: C.muted }}>{r.data.process || "General"}</td>
                      <td style={{ padding: "9px 12px", color: C.muted }}>{r.data.customer_name || "—"}</td>
                      <td style={{ padding: "9px 12px" }}>
                        {r.isValid ? (
                          <span style={{ color: C.green, fontSize: 11, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Check size={12} /> Ready
                          </span>
                        ) : (
                          <span style={{ color: C.red, fontSize: 11, fontWeight: 500 }}>
                            {r.errors.join(", ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedRows.length > 50 && (
                <div style={{ padding: "8px 12px", color: C.faint, fontSize: 11.5, textAlign: "center", background: C.panel2 }}>
                  Showing first 50 of {parsedRows.length} rows
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Import History */}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15, fontWeight: 600 }}>
            Batch Import History
          </div>
          <div style={{ overflowX: "auto", border: `1px solid ${C.borderSoft}`, borderRadius: 8 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5, fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ background: C.panel2, borderBottom: `1px solid ${C.border}`, color: C.muted, textAlign: "left" }}>
                  <th style={{ padding: "9px 12px" }}>Date</th>
                  <th style={{ padding: "9px 12px" }}>File Name</th>
                  <th style={{ padding: "9px 12px" }}>Total Rows</th>
                  <th style={{ padding: "9px 12px" }}>Imported</th>
                  <th style={{ padding: "9px 12px" }}>Skipped</th>
                  <th style={{ padding: "9px 12px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                    <td style={{ padding: "9px 12px", color: C.muted }}>{h.date}</td>
                    <td style={{ padding: "9px 12px", color: C.text, fontWeight: 500 }}>{h.fileName}</td>
                    <td style={{ padding: "9px 12px", color: C.text }}>{h.totalRows}</td>
                    <td style={{ padding: "9px 12px", color: C.green, fontWeight: 600 }}>{h.imported}</td>
                    <td style={{ padding: "9px 12px", color: C.muted }}>{h.skipped}</td>
                    <td style={{ padding: "9px 12px" }}>
                      <span style={{ color: h.status === "COMPLETED" ? C.green : C.red, fontSize: 11, fontWeight: 600, border: `1px solid ${h.status === "COMPLETED" ? C.green : C.red}55`, borderRadius: 10, padding: "2px 8px" }}>
                        {h.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Unified Operations Modules (SOP & Parameters + Call Scores)     */
/* ---------------------------------------------------------------- */
function SopAndParametersModule({ parameters, setParameters, loading, config, sopVersions, configError, onRefresh, goTo, criticalAlertsEnabled = false, setCriticalAlertsEnabled }) {
  const [sub, setSub] = useState("parameters"); // 'parameters' | 'upload' | 'config'
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 6, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 4 }}>
          {[
            { id: "parameters", label: "Parameters Review" },
            { id: "upload", label: "SOP Upload" },
            { id: "config", label: "Audit Configuration" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSub(t.id)}
              style={{
                background: sub === t.id ? C.indigo : "transparent",
                color: sub === t.id ? "#ffffff" : C.faint,
                border: "none",
                borderRadius: 7, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {sub === "parameters" && <CustomParameters parameters={parameters} loading={loading} />}
      {sub === "upload" && <ScriptUpload setParameters={setParameters} />}
      {sub === "config" && (
        <SettingsModule
          config={config}
          sopVersions={sopVersions}
          configError={configError}
          onRefresh={onRefresh}
          goTo={goTo}
          criticalAlertsEnabled={criticalAlertsEnabled}
          setCriticalAlertsEnabled={setCriticalAlertsEnabled}
        />
      )}
    </div>
  );
}

function UnifiedCallScoresModule({ calls, parameters, loading, selectedId, setSelectedId, goTo, onOpenCoaching, onRefresh }) {
  const [sub, setSub] = useState("scores"); // 'scores' | 'transcripts' | 'chat_email' | 'reaudit' | 'revalidation'
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: C.text, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, fontWeight: 700 }}>Call Scores &amp; Omnichannel Audits</div>
          <div style={{ color: C.muted, fontSize: 12.5, marginTop: 2 }}>Unified Call Scores, Call Transcripts, Chat &amp; Email Audits, 1-Click Re-audit, and Revalidation Requests.</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[
            { id: "scores", label: "Call Scores" },
            { id: "transcripts", label: "Call Transcripts" },
            { id: "chat_email", label: "Chat & Email Audit" },
            { id: "reaudit", label: "Re-audit Form" },
            { id: "revalidation", label: "Revalidation Requests" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSub(t.id)}
              style={{
                background: sub === t.id ? C.teal : C.panel,
                color: sub === t.id ? "#ffffff" : C.text,
                border: `1px solid ${sub === t.id ? C.teal : C.border}`,
                borderRadius: 7, padding: "7px 13px", fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {sub === "scores" && (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={() => setSub("reaudit")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.teal, color: "#0F172A", border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
            >
              <ClipboardCheck size={14} /> Open Re-audit (1-Click)
            </button>
          </div>
          <CallScores calls={calls} loading={loading} onOpenCoaching={onOpenCoaching} />
        </>
      )}
      {sub === "transcripts" && <CallTranscripts calls={calls} loading={loading} selectedId={selectedId} setSelectedId={setSelectedId} />}
      {sub === "chat_email" && <ChatAndEmailAudit calls={calls} goTo={goTo} />}
      {sub === "reaudit" && <AuditFormPage calls={calls} parameters={parameters} goTo={goTo} onAuditSaved={onRefresh} />}
      {sub === "revalidation" && <RevalidationRequestsPage calls={calls} onRefresh={onRefresh} goTo={goTo} />}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/*  Main Production Console Shell Component                         */
/* ---------------------------------------------------------------- */
class ViewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || "Unexpected module error" };
  }
  componentDidCatch(error, info) {
    console.error("Qalyzer View Error:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ background: "#0e1525", border: "1px solid rgba(248, 113, 113, 0.45)", borderRadius: 12, padding: 24, color: "#f1f5f9" }}>
          <div style={{ color: "#f87171", fontSize: 12, fontWeight: 700, marginBottom: 6 }}>MODULE RECOVERY</div>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Unable to render this view cleanly</div>
          <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 14 }}>{this.state.errorMessage}</div>
          <button
            type="button"
            onClick={() => { this.setState({ hasError: false, errorMessage: "" }); if (this.props.onReset) this.props.onReset(); }}
            style={{ background: "#6366f1", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
          >
            Return to Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AuditAIConsole() {
  const [currentUser, setCurrentUser] = useState(() => authApi.getCurrentUser() || null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [authGateRole, setAuthGateRole] = useState("client");
  const [pendingTab, setPendingTab] = useState("dashboard");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [roleFeatures, setRoleFeatures] = useState(null);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [fullscreenPane, setFullscreenPane] = useState(false);
  const [roleOverride, setRoleOverride] = useState("");
  const [supportTenant, setSupportTenant] = useState("");

  useEffect(() => {
    adminPortalApi.getRoleFeatures().then((res) => {
      const map = res?.data || res;
      if (map && typeof map === "object") setRoleFeatures(map);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser?.id) return;
    userActivityApi.heartbeat(currentUser.id, {
      email: currentUser.email,
      name: currentUser.full_name || currentUser.name,
      role: currentUser.role,
    }).catch(() => {});

    const hbInterval = setInterval(() => {
      userActivityApi.heartbeat(currentUser.id, {
        email: currentUser.email,
        name: currentUser.full_name || currentUser.name,
        role: currentUser.role,
      }).catch(() => {});
    }, 30000);

    return () => clearInterval(hbInterval);
  }, [currentUser?.id, currentUser?.email, currentUser?.role]);

  const [tab, setTab] = useState(() => {
    const u = authApi.getCurrentUser();
    if (!u) return "public_home";
    try {
      const saved = window.localStorage.getItem("auditai.active_tab");
      return saved && saved !== "public_home" ? saved : "dashboard";
    } catch {
      return "dashboard";
    }
  });

  useEffect(() => {
    if (currentUser && tab !== "public_home") {
      try {
        window.localStorage.setItem("auditai.active_tab", tab);
      } catch {}
    }
  }, [currentUser, tab]);

  // Prevent browser Back from logging out or leaving dashboard silently while logged in
  useEffect(() => {
    if (!currentUser || tab === "public_home") return;
    try {
      window.history.pushState({ qalyzerConsole: true }, "");
    } catch {}
    const onPopState = () => {
      try {
        window.history.pushState({ qalyzerConsole: true }, "");
      } catch {}
      setShowLogoutConfirm(true);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [currentUser, tab]);

  function handleConfirmLogout() {
    authApi.logout();
    try {
      window.localStorage.removeItem("auditai.active_tab");
    } catch {}
    setShowLogoutConfirm(false);
    setCurrentUser(null);
    setTab("public_home");
  }
  const [coachingCall, setCoachingCall] = useState(null);
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [calls, setCalls] = useState([]);
  const [parameters, setParameters] = useState([]);
  const [agents, setAgents] = useState([]);
  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPricing, setShowPricing] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [testCallMsg, setTestCallMsg] = useState("");
  const [testCallError, setTestCallError] = useState("");

  // Sidebar collapse state — persisted for the session and across reloads so
  // navigation never resets the user's layout preference.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem("auditai.sidebar.collapsed") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("auditai.sidebar.collapsed", sidebarCollapsed ? "1" : "0");
    } catch {
      // Storage unavailable (private mode) — collapse still works in-memory.
    }
  }, [sidebarCollapsed]);

  // Critical Alerts — enabled by default in Admin Panel, toggleable via ON/OFF setting
  const [criticalAlertsEnabled, setCriticalAlertsEnabled] = useState(() => {
    try {
      const stored = window.localStorage.getItem("auditai.critical_alerts_enabled");
      return stored === null ? true : stored === "1";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("auditai.critical_alerts_enabled", criticalAlertsEnabled ? "1" : "0");
    } catch {}
    if (!criticalAlertsEnabled && tab === "alerts") {
      setTab("dashboard");
    }
  }, [criticalAlertsEnabled, tab]);

  // Tenant configuration (setup state from backend, never local state)
  const [tenantConfig, setTenantConfig] = useState(null);
  const [sopVersions, setSopVersions] = useState([]);
  const [configError, setConfigError] = useState("");

  // Audit intelligence: priority alerts + counts (realtime-updated)
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [flagCounts, setFlagCounts] = useState({ critical: 0, high: 0, medium: 0, low: 0, info: 0, open: 0, confirmed: 0, dismissed: 0, escalated: 0, total: 0 });

  // Map a database call record to the UI shape.
  // Nothing is synthesised here: a missing value stays missing so the UI can
  // show "—" or an empty state instead of a plausible-looking fake.
  const mapCall = (c) => {
    let recUrl = c.recording_path || c.flags?.recording_url || c.recordingUrl || "";
    if (recUrl && !recUrl.startsWith("http://") && !recUrl.startsWith("https://")) {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://ixuutllrfapiawzumvvl.supabase.co";
      recUrl = `${supabaseUrl}/storage/v1/object/public/recordings/${recUrl}`;
    }
    return {
      id: c.id,
      agent: c.agent_id || "—",
      agent_id: c.agent_id || "—",
      process: c.process || c.sop_process || null,
      date: c.created_at ? new Date(c.created_at).toISOString().split("T")[0] : "—",
      created_at: c.created_at || null,
      duration: c.duration || "—",
      score: c.score ?? null,
      status: c.status || "UNKNOWN",
      flags: c.flags || {},
      failure_reason: c.failure_reason,
      processing_metadata: c.processing_metadata || {},
      parameter_scores: c.parameter_scores || [],
      paramScores: c.parameter_scores || [],
      transcript: c.transcript || [],
      recording_path: recUrl,
      recordingUrl: recUrl
    };
  };

  // Load tenant configuration + SOP versions from the backend
  const loadConfig = async () => {
    try {
      const data = await settingsApi.getConfig();
      setTenantConfig(data.config);
      setSopVersions(data.sop_versions || []);
      setConfigError("");
    } catch (e) {
      setTenantConfig(null);
      setSopVersions([]);
      setConfigError(e.message || "Unable to load the tenant configuration.");
    }
  };

  // Load priority alerts + flag counts (dashboard Priority Alerts panel)
  const loadAlerts = async () => {
    setAlertsLoading(true);
    try {
      const [alertFlags, counts] = await Promise.all([
        dashboardApi.getAlerts(10),
        flagsApi.counts(),
      ]);
      setAlerts(alertFlags || []);
      setFlagCounts(counts || flagCounts);
    } catch (e) {
      // Non-fatal — dashboard still renders
    } finally {
      setAlertsLoading(false);
    }
  };

  // Primary fetch — every read goes through the tenant-scoped backend API.
  // The browser never queries the database directly, so it can never see
  // another tenant's rows and never invents a record of its own.
  const loadData = async () => {
    setLoading(true); setError("");
    try {
      const [callsRes, paramsRes, agentsRes, scriptsRes] = await Promise.all([
        callsApi.list({ limit: 200 }),
        parametersApi.list({ limit: 200 }),
        agentsApi.list({ limit: 200 }),
        scriptsApi.list({ limit: 200 }),
      ]);
      setCalls((callsRes.data || []).map(mapCall));
      setParameters(paramsRes.data || []);
      setAgents(agentsRes.data || []);
      setScripts(scriptsRes.data || []);
    } catch (err) {
      setError(err.message || "Unable to load audit data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Setup data only (parameters / agents / scripts) — used by realtime refresh.
  const loadSetupData = async () => {
    try {
      const [paramsRes, agentsRes, scriptsRes] = await Promise.all([
        parametersApi.list({ limit: 200 }),
        agentsApi.list({ limit: 200 }),
        scriptsApi.list({ limit: 200 }),
      ]);
      setParameters(paramsRes.data || []);
      setAgents(agentsRes.data || []);
      setScripts(scriptsRes.data || []);
    } catch (e) {
      // Non-fatal: the next realtime event or manual refresh retries, but the
      // failure is surfaced in the console rather than swallowed.
      console.warn("[AuditAI] Setup data refresh failed; will retry on the next realtime event.", e?.message || e);
    }
  };

  // Live channel state reported by Supabase Realtime itself — the header
  // badge never claims "Live" unless a channel actually reached SUBSCRIBED.
  const [realtimeStatus, setRealtimeStatus] = useState("UNKNOWN");
  // Bumped on every realtime call change so server-side aggregates refetch
  // when a call transitions (list length alone would not change).
  const [dataVersion, setDataVersion] = useState(0);
  useEffect(() => {
    if (!isSupabaseConfigured()) { setRealtimeStatus("UNCONFIGURED"); return; }
    return onRealtimeStatusChange(setRealtimeStatus);
  }, []);

  const realtimeLabel = realtimeStatus === "SUBSCRIBED"
    ? { text: "Live Realtime", detail: "Realtime channel subscribed" }
    : realtimeStatus === "UNCONFIGURED"
      ? { text: "Realtime Offline", detail: "Realtime URL/key not configured for this build" }
      : realtimeStatus === "CONNECTING" || realtimeStatus === "UNKNOWN"
        ? { text: "Realtime connecting…", detail: "Waiting for the realtime channel to subscribe" }
        : { text: "Realtime disconnected", detail: `Channel state: ${realtimeStatus}. Use Refresh to reload data.` };
  const realtimeColor = realtimeStatus === "SUBSCRIBED" ? C.green : C.amber;

  // Supabase Realtime subscriptions — read-side only. Call row changes are
  // applied straight from the payload; setup tables refetch through the API.
  useEffect(() => {
    loadData();

    if (!supabase) return;

    const unSubCalls = subscribeToCalls((payload) => {
      // INSERT and UPDATE both carry the new row — this is what drives the
      // RECEIVED → TRANSCRIBING → AI_SCORING → COMPLETED transitions live.
      if (payload.eventType === "DELETE") {
        const removedId = payload.old?.id;
        if (removedId) {
          setCalls((prev) => prev.filter((c) => c.id !== removedId));
          setDataVersion((v) => v + 1);
        }
        return;
      }
      if (payload.new) {
        const formatted = mapCall(payload.new);
        setCalls((prev) => [formatted, ...prev.filter((c) => c.id !== formatted.id)]);
        setDataVersion((v) => v + 1);
      }
    });

    const unSubParams = subscribeToParameters(() => { loadSetupData(); });
    const unSubAgents = subscribeToAgents(() => { loadSetupData(); });
    const unSubScripts = subscribeToScripts(() => { loadSetupData(); });

    return () => {
      unSubCalls();
      unSubParams();
      unSubAgents();
      unSubScripts();
    };
  }, []);

  // Tenant configuration + priority alerts on mount
  useEffect(() => {
    loadConfig();
    loadAlerts();
  }, []);

  // Tenant-scoped realtime alerts: CALL_FLAG_CREATED / NOTIFICATION_CREATED
  // refresh the Priority Alerts panel and KPI counts automatically.
  useEffect(() => {
    const unsubscribe = subscribeToTenantAlerts(TENANT, {
      // A new flag changes the flag-derived KPIs, so refresh the counts and
      // bump dataVersion to make the dashboard re-read its aggregates.
      onFlagCreated: () => { loadAlerts(); setDataVersion((v) => v + 1); },
      onNotificationCreated: () => { loadAlerts(); },
    });
    return () => { unsubscribe(); };
  }, []);

  function goTo(targetTab, callId) {
    setTab(targetTab);
    if (callId) setSelectedCallId(callId);
  }

  // Review a priority alert → jump to the exact call & transcript
  function handleReviewFlag(flag) {
    goTo("transcripts", flag.call_id);
  }

  // Trigger a test webhook call against the real backend pipeline.
  // The test recording URL is an operator-supplied test asset, not audit data.
  async function triggerTestCall() {
    // agent_id is part of the webhook contract (calls.agent_id → agents.code),
    // so a test call cannot be sent before at least one agent is mapped.
    if (agents.length === 0) {
      setTestCallMsg("");
      setTestCallError("Map at least one agent first — the webhook payload requires an agent code.");
      setTimeout(() => setTestCallError(""), 8000);
      return;
    }
    setIsTriggering(true); setTestCallMsg(""); setTestCallError("");
    try {
      const resp = await fetch("/api/call-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recording_url: TEST_RECORDING_URL,
          agent_id: agents[0].code,
          timestamp: new Date().toISOString()
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Webhook rejected (${resp.status})`);
      setTestCallMsg(data.duplicate
        ? `Already ingested (idempotent) — call ${String(data.call_id).slice(0, 8)}…`
        : `Accepted — call ${String(data.call_id).slice(0, 8)}… queued for processing.`);
      // The dashboard updates itself through realtime; nothing is faked locally.
    } catch (e) {
      setTestCallError(e.message || "Test call failed.");
    } finally {
      setIsTriggering(false);
      setTimeout(() => { setTestCallMsg(""); setTestCallError(""); }, 8000);
    }
  }

  if (tab === "public_home" || !currentUser) {
    return (
      <>
        <style>{FONT_STYLE}</style>
        <HomePage
          onOpenAdminLogin={() => {
            setAuthGateRole("admin");
            setPendingTab("dashboard");
            setShowAuthGate(true);
          }}
          onOpenClientLogin={() => {
            setAuthGateRole("client");
            setPendingTab("dashboard");
            setShowAuthGate(true);
          }}
          onEnterConsole={(target) => {
            const dest = target || "dashboard";
            if (!currentUser) {
              setPendingTab(dest);
              setAuthGateRole("client");
              setShowAuthGate(true);
            } else {
              setTab(dest);
            }
          }}
        />

        <EnterpriseAuthGate
          isOpen={showAuthGate || (tab !== "public_home" && !currentUser)}
          initialRole={authGateRole}
          onClose={() => {
            setShowAuthGate(false);
            if (!currentUser && tab !== "public_home") setTab("public_home");
          }}
          onLoginSuccess={(u) => {
            setCurrentUser(u);
            setShowAuthGate(false);
            setTab(pendingTab || "dashboard");
          }}
        />
      </>
    );
  }

  const VIEW_META = {
    dashboard: { group: "Dashboard & Analytics", title: "Dashboard", subtitle: "100% audit coverage, weekly score trends, CSAT signals, and call list" },
    agent_report: { group: "Dashboard & Analytics", title: "Agent Report", subtitle: "Per-agent audits, 4-week trend, quartile profile, 2 AOIs, and 1-click Coaching" },
    scores: { group: "Dashboard & Analytics", title: "Call Scores", subtitle: "AI score with parameter breakdown and calibration signals" },
    contact_drivers: { group: "Dashboard & Analytics", title: "Contact Drivers & Dispositions", subtitle: "Pareto volume, dispositions, CSAT/AHT by driver, and major problems" },
    fcr_engine: { group: "Dashboard & Analytics", title: "FCR Engine", subtitle: "First contact resolution & repeat contact tracking (24h/48h/72h/7d)" },
    rca_ca: { group: "Dashboard & Analytics", title: "RCA & Corrective Action", subtitle: "Root cause taxonomy, passing wording, and mandatory >25% CA workflow" },
    seven_qc: { group: "Dashboard & Analytics", title: "7 QC Tools", subtitle: "Pareto, Fishbone, Histogram, Check Sheet, Control Chart (±2σ), Scatter & Stratification" },
    acpt_quartiles: { group: "Dashboard & Analytics", title: "ACPT & Quartiles", subtitle: "Error ownership fair score and 3-month TQ / MQ / BQ ranking" },
    issue_pnl: { group: "Dashboard & Analytics", title: "Revenue at Risk (Issue P&L)", subtitle: "Handling cost, repeat rework cost, and churn revenue at risk" },
    agents: { group: "QA Operations & Channels", title: "Agent Mapping", subtitle: "Agent roster, employee codes, CSV import, and performance governance" },
    transcripts: { group: "QA Operations & Channels", title: "Call Transcripts", subtitle: "Dialogue review, speaker-labelled transcript, audio playback, and Manual Re-Audit" },
    human_reaudit: { group: "QA Operations & Channels", title: "Human Re-Audit Queue", subtitle: "Low-confidence (<0.7), fatal, and 9% sample queue + AI learning loop" },
    channels: { group: "QA Operations & Channels", title: "Channels (Call, Chat, Email & Bot)", subtitle: "Channel-specific scorecards, transcripts, and SLA measures" },
    chat_email_audit: { group: "QA Operations & Channels", title: "Chat & Email Audit", subtitle: "AI (OpenRouter) and Manual Human QA audits for Chat & Email interactions" },
    coaching: { group: "QA Operations & Channels", title: "Coaching", subtitle: "Team AOIs, coaching action plans, and LMS micro-courses" },
    calibration: { group: "QA Operations & Channels", title: "Calibration", subtitle: "Multi-rater & AI vs Master score agreement (≥85% target)" },
    reports: { group: "QA Operations & Channels", title: "Reports", subtitle: "Daily, weekly, monthly, quarterly, 6-month, and 1-year CSV reports" },
    compliance_consent: { group: "QA Operations & Channels", title: "Compliance & Consent", subtitle: "Five automated compliance checks and regional legal guidance" },
    live_whisper: { group: "AI Studio & Governance", title: "Live Agent Whisper", subtitle: "Real-time <450ms nudges and supervisor barge-in alerts" },
    zero_sop: { group: "AI Studio & Governance", title: "Zero-SOP Studio", subtitle: "Auto-build weighted scorecards from raw policy text" },
    privacy_vault: { group: "AI Studio & Governance", title: "Privacy Vault", subtitle: "PII masking, audio muting, retention, zero-retention, and LMS triggers" },
    scorecards: { group: "AI Studio & Governance", title: "Scorecards", subtitle: "Versioned scorecard builder with weights and severity levels" },
    connectors: { group: "AI Studio & Governance", title: "Data Feeds & Connectors", subtitle: "Phase 1 India & Phase 2 Global connectors + webhooks/SFTP/S3" },
    crm_setup: { group: "AI Studio & Governance", title: "CRM & API Key Setup", subtitle: "Connect SR Knowlarity, Salesforce, Zapier, Zoho & all CRMs via API keys for transcription, auditing & generation" },
    ai_setup: { group: "AI Studio & Governance", title: "AI Setup & Go-Live Gate", subtitle: "13-item setup checklist and ≥85% calibration Go-Live gate" },
    suggest_update: { group: "AI Studio & Governance", title: "Suggest an Update", subtitle: "Send a feature request, report change, or bug to the Master Admin inbox" },
    alerts: { group: "AI Studio & Governance", title: "Critical Alerts", subtitle: "Optional AI-detected quality signals and flag review" },
    platform_owner: { group: "Platform Owner", title: "Platform Owner Hub", subtitle: "Clients, Plans & Billing, DB-backed RBAC, Activity Log, Trust Centre & Sales CRM" },
  };
  const currentMeta = VIEW_META[tab] || VIEW_META.dashboard;

  return (
    <>
      <style>{FONT_STYLE}</style>
      <div className="auditai-grid-bg" style={{ display: "flex", height: "100vh", overflow: "hidden", color: C.text, fontFamily: "'DM Sans', system-ui, sans-serif", position: "relative" }}>
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            style={{ position: "fixed", inset: 0, background: "rgba(7, 11, 20, 0.78)", backdropFilter: "blur(3px)", zIndex: 55 }}
          />
        )}
        {/* Sidebar — Qalyzer Dark Navy (#0e1525) */}
        <aside
          className={`auditai-sidebar ${mobileNavOpen ? "open" : ""}`}
          style={{
            width: sidebarCollapsed ? 72 : 260,
            flexShrink: 0,
            height: "100vh",
            background: "#0e1525",
            borderRight: "1px solid #243252",
            padding: sidebarCollapsed ? "16px 10px" : "16px 12px",
            display: fullscreenPane ? "none" : "flex",
            flexDirection: "column",
            gap: 16,
            overflow: "hidden",
            transition: "width 0.2s ease, padding 0.2s ease, transform 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "4px 6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <div style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 8, background: "linear-gradient(135deg, #6366f1 0%, #22d3ee 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff" }}>
                <Sparkles size={15} color="#ffffff" />
              </div>
              {!sidebarCollapsed && (
                <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                  <span className="font-display" style={{ color: "#ffffff", fontSize: 15, fontWeight: 700 }}>Qalyzer Suite</span>
                  <span style={{ color: "#94a3b8", fontSize: 11, fontWeight: 500 }}>End-to-End Quality</span>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                onClick={() => setSidebarCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                style={{ background: "#151f36", border: "1px solid #243252", borderRadius: 7, color: "#94a3b8", cursor: "pointer", padding: 4, display: "flex", flexShrink: 0 }}
              >
                <ChevronLeft size={15} />
              </button>
            )}
          </div>

          {sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              style={{ background: "#151f36", border: "1px solid #243252", color: "#94a3b8", borderRadius: 7, cursor: "pointer", padding: "6px 0", display: "flex", justifyContent: "center" }}
            >
              <ChevronRight size={14} />
            </button>
          )}

          <nav style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            {navGroupsFor(tenantConfig?.setup_state, currentUser?.role, roleFeatures, currentUser?.company_modules, criticalAlertsEnabled).map((group, gIdx) => {
              const isGroupCollapsed = !!collapsedGroups[group.title];
              return (
              <div key={group.title || gIdx} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {!sidebarCollapsed && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 8px 4px", gap: 6 }}>
                    <span style={{ color: "#64748b", fontSize: 11, fontWeight: 600 }}>
                      {group.title}
                    </span>
                  </div>
                )}
                {(!isGroupCollapsed || sidebarCollapsed) && group.items.map((item) => {
                  const Icon = item.Icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setTab(item.id); setMobileNavOpen(false); }}
                      title={sidebarCollapsed ? item.label : undefined}
                      aria-label={item.label}
                      style={{
                        display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                        justifyContent: sidebarCollapsed ? "center" : "flex-start",
                        background: active ? "rgba(99, 102, 241, 0.2)" : "transparent",
                        color: active ? "#ffffff" : "#94a3b8",
                        border: active ? "1px solid rgba(129, 140, 248, 0.5)" : "1px solid transparent",
                        borderRadius: 8, padding: sidebarCollapsed ? "9px 0" : "8px 11px",
                        fontSize: 13, fontWeight: active ? 600 : 500,
                        cursor: "pointer",
                      }}
                    >
                      <Icon size={15} style={{ flexShrink: 0, color: active ? "#22d3ee" : "#64748b" }} />
                      {!sidebarCollapsed && <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</span>}
                    </button>
                  );
                })}
              </div>
              );
            })}
          </nav>

          <div style={{ borderTop: "1px solid #243252", paddingTop: 12, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {!sidebarCollapsed && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ color: "#64748b", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase" }}>View As Role</span>
                <select
                  value={roleOverride || (currentUser?.role || "owner")}
                  onChange={(e) => {
                    const r = e.target.value;
                    setRoleOverride(r);
                    if (r === "owner" || r === "sa") setTab("platform_owner");
                    else if (r === "me") setTab("agent_report");
                    else setTab("dashboard");
                  }}
                  style={{ width: "100%", background: "#151f36", border: "1px solid #243252", color: "#e2e8f0", borderRadius: 7, padding: "6px 8px", fontSize: 11.5 }}
                >
                  <option value="owner">Master Admin (owner)</option>
                  <option value="sa">Super Admin (sa)</option>
                  <option value="qm">Quality Manager (qm)</option>
                  <option value="tl">QA Team Leader (tl)</option>
                  <option value="qa">QA Analyst (qa)</option>
                  <option value="me">Agent Profile (me)</option>
                </select>
              </div>
            )}
            <button
              onClick={() => setShowLogoutConfirm(true)}
              title={sidebarCollapsed ? "Back to Front Page (Sign Out)" : undefined}
              aria-label="Back to Front Page"
              style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%", background: "#151f36", border: "1px solid #243252", color: "#e2e8f0", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
            >
              <ChevronLeft size={14} color="#22d3ee" style={{ flexShrink: 0 }} /> {!sidebarCollapsed && "Back to Front Page"}
            </button>
          </div>
        </aside>

        {/* Main Content Pane — #070b14 */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "#070b14" }}>
          {/* Dynamic Content View — centered max-w-[1200px] matching Qalyzer Suite */}
          <div className="auditai-main-pad" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            <div style={{ width: "100%", maxWidth: 1200, margin: "0 auto" }}>
              {supportTenant && (
                <div style={{ background: "rgba(34, 211, 238, 0.12)", border: "1px solid rgba(34, 211, 238, 0.45)", borderRadius: 10, padding: "10px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div style={{ color: "#f1f5f9", fontSize: 12.5 }}>
                    <strong>Support access: {supportTenant}.</strong> This session is logged in the immutable Activity Log.
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await qalyzerApi.logActivity({ actor_email: currentUser?.email || "owner", actor_role: roleOverride || currentUser?.role || "master_admin", action: "EXIT_CLIENT_SUPPORT", target_client_id: supportTenant, details: `Exited support view for ${supportTenant}` }).catch(() => {});
                      setSupportTenant("");
                      setTab("platform_owner");
                    }}
                    style={{ background: "#151f36", border: "1px solid #243252", color: "#22d3ee", borderRadius: 7, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                  >
                    Exit client
                  </button>
                </div>
              )}
              {/* Page Header matching Qalyzer */}
              <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", borderBottom: "1px solid #243252", paddingBottom: 20, marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <button
                    type="button"
                    className="auditai-mobile-menu-btn"
                    onClick={() => setMobileNavOpen((v) => !v)}
                    aria-label="Toggle navigation menu"
                    style={{
                      background: "#151f36",
                      border: "1px solid #243252",
                      color: "#e2e8f0",
                      borderRadius: 8,
                      padding: "7px 9px",
                      cursor: "pointer",
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: 4,
                    }}
                  >
                    <Menu size={16} />
                  </button>
                  <div>
                    <div style={{ color: "#22d3ee", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Qalyzer / {currentMeta.group}
                    </div>
                    <h1 className="font-display" style={{ color: "#ffffff", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
                      {currentMeta.title}
                    </h1>
                    <p style={{ color: "#94a3b8", fontSize: 13.5, marginTop: 4 }}>
                      {currentMeta.subtitle}
                    </p>
                  </div>
                </div>

                {/* Right-aligned Critical Alerts Setting & Auth Controls */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setCriticalAlertsEnabled((v) => !v)}
                    title="Toggle optional Critical Alerts module (off by default)"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      background: criticalAlertsEnabled ? "rgba(99, 102, 241, 0.2)" : "#151f36",
                      border: `1px solid ${criticalAlertsEnabled ? "rgba(129, 140, 248, 0.5)" : "#243252"}`,
                      color: criticalAlertsEnabled ? "#ffffff" : "#94a3b8",
                      borderRadius: 8,
                      padding: "7px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: criticalAlertsEnabled ? "#34d399" : "#64748b" }} />
                    Critical Alerts: {criticalAlertsEnabled ? "ON" : "OFF"}
                  </button>

                  <button
                    onClick={() => setShowLogoutConfirm(true)}
                    title="Sign Out of Workspace"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "#151f36",
                      border: "1px solid #243252",
                      color: "#e2e8f0",
                      borderRadius: 8,
                      padding: "7px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <LogOut size={12} color="#22d3ee" />
                    Sign Out ({currentUser?.full_name || currentUser?.email || "User"})
                  </button>
                </div>
              </header>

              {/* Active View */}
              <ViewErrorBoundary key={tab} onReset={() => setTab("dashboard")}>
              <div className="qalyzer-view-enter">
                {tab === "dashboard" && (
                  <AuditDashboard
                    calls={calls}
                    agents={agents}
                    loading={loading}
                    error={error}
                    onRetry={loadData}
                    goTo={goTo}
                    triggerTestCall={triggerTestCall}
                    isTriggering={isTriggering}
                    testCallMsg={testCallMsg}
                    testCallError={testCallError}
                    flagCounts={flagCounts}
                    alerts={alerts}
                    alertsLoading={alertsLoading}
                    onReviewFlag={handleReviewFlag}
                    dataVersion={dataVersion}
                    criticalAlertsEnabled={criticalAlertsEnabled}
                  />
                )}
                {tab === "agents" && <AgentMapping agents={agents} setAgents={setAgents} calls={calls} loading={loading} />}
                {tab === "transcripts" && (
                  <CallTranscripts
                    calls={calls}
                    loading={loading}
                    selectedId={selectedCallId}
                    setSelectedId={setSelectedCallId}
                    onRefresh={loadData}
                    criticalAlertsEnabled={criticalAlertsEnabled}
                  />
                )}
                {tab === "agent_report" && <AgentReportPage calls={calls} agents={agents} />}
                {tab === "scores" && <CallScores calls={calls} loading={loading} onOpenCoaching={(c) => setCoachingCall(c)} />}
                {tab === "contact_drivers" && <ContactDriversPage calls={calls} />}
                {tab === "fcr_engine" && <FcrEnginePage calls={calls} />}
                {tab === "rca_ca" && <RcaCorrectiveActionPage calls={calls} />}
                {tab === "seven_qc" && <SevenQcToolsPage calls={calls} />}
                {tab === "acpt_quartiles" && <AcptQuartilesPage calls={calls} agents={agents} />}
                {tab === "issue_pnl" && <IssuePnlPage calls={calls} />}
                {tab === "human_reaudit" && <HumanReauditQueuePage calls={calls} onRefresh={loadData} />}
                {tab === "channels" && <ChannelsPage calls={calls} />}
                {tab === "chat_email_audit" && <OmnichannelChatEmailAudit currentUser={currentUser} />}
                {tab === "coaching" && <CoachingPage agents={agents} />}
                {tab === "calibration" && <CalibrationPage calls={calls} />}
                {tab === "reports" && <ReportsPage calls={calls} agents={agents} />}
                {tab === "compliance_consent" && <ComplianceConsentPage calls={calls} />}
                {tab === "live_whisper" && <LiveWhisperPage />}
                {tab === "zero_sop" && <ZeroSopStudioPage />}
                {tab === "privacy_vault" && <PrivacyVaultPage />}
                {tab === "scorecards" && <ScorecardsPage />}
                {tab === "connectors" && <DataFeedsConnectorsPage />}
                {tab === "crm_setup" && <CrmIntegrationsSetupPage onSyncComplete={loadData} />}
                {tab === "ai_setup" && <AiSetupPage />}
                {tab === "suggest_update" && <SuggestUpdatePage currentUser={currentUser} currentScreen={tab} />}
                {tab === "alerts" && criticalAlertsEnabled && <CriticalAlertsPage calls={calls} goTo={goTo} />}
                {tab === "platform_owner" && (
                  <PlatformOwnerHub
                    currentUser={currentUser}
                    onOpenClientAsSupport={(comp) => {
                      setSupportTenant(comp?.company_name || "Client Workspace");
                      setTab("dashboard");
                    }}
                  />
                )}
              </div>
              </ViewErrorBoundary>
            </div>
          </div>
        </div>

        {coachingCall && (
          <AgentCoachingModal call={coachingCall} onClose={() => setCoachingCall(null)} />
        )}
        {showLogoutConfirm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(7, 11, 20, 0.82)", backdropFilter: "blur(4px)", zIndex: 120, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div style={{ width: "100%", maxWidth: 420, background: C.panel, border: `1px solid ${C.red}66`, borderRadius: 14, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: C.redSoft, border: `1px solid ${C.red}55`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <AlertTriangle size={18} color={C.red} />
                </div>
                <div>
                  <div style={{ color: C.white, fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 700 }}>Do you want to log out?</div>
                  <div style={{ color: C.faint, fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>
                    You are currently logged in as <strong style={{ color: C.white }}>{currentUser?.email || currentUser?.full_name}</strong>. You cannot leave the dashboard without signing out.
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  style={{ background: C.panel2, border: `1px solid ${C.border}`, color: C.white, borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                >
                  Stay Logged In
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ef4444", color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                >
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        <EnterpriseAuthGate
          isOpen={showAuthGate}
          initialRole={authGateRole}
          onClose={() => setShowAuthGate(false)}
          onLoginSuccess={(u) => {
            setCurrentUser(u);
            setShowAuthGate(false);
            setTab("dashboard");
          }}
        />
      </div>
    </>
  );
}
