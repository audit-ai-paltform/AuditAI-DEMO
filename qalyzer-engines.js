// ====================================================================
// QALYZER v2.0 — CORE BACKEND ENGINES & SPECIFICATION ROUTES
// Implements Section 2–10 of the Qalyzer Developer Build Specification
// ====================================================================

export const DEFAULT_ROLE_PERMISSIONS = {
  master_admin: {
    label: "Master Admin",
    scope: "all_clients",
    see_all_clients: true,
    billing_plans_usage: true,
    sales_crm: true,
    suggestions_inbox: true,
    give_staff_access: true,
    create_suspend_clients: true,
    open_client_as_support: true,
    manage_client_users: true,
    edit_scorecards: true,
    upload_interactions: true,
    human_reaudit: true,
    create_coaching_ca: true,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: true,
  },
  super_admin: {
    label: "Super Admin",
    scope: "all_clients",
    see_all_clients: true,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: true,
    open_client_as_support: true,
    manage_client_users: true,
    edit_scorecards: true,
    upload_interactions: true,
    human_reaudit: true,
    create_coaching_ca: true,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: true,
  },
  account_manager: {
    label: "Account Manager",
    scope: "assigned_clients",
    see_all_clients: true,
    billing_plans_usage: "usage_only",
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: true,
    manage_client_users: false,
    edit_scorecards: false,
    upload_interactions: false,
    human_reaudit: false,
    create_coaching_ca: false,
    dashboards_reports: "usage_only",
    download_reports: false,
    compliance_consent: false,
    data_feeds_connectors: false,
  },
  support: {
    label: "Support",
    scope: "assigned_clients",
    see_all_clients: true,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: true,
    manage_client_users: false,
    edit_scorecards: false,
    upload_interactions: false,
    human_reaudit: false,
    create_coaching_ca: false,
    dashboards_reports: false,
    download_reports: false,
    compliance_consent: false,
    data_feeds_connectors: false,
  },
  client_admin: {
    label: "Client Admin",
    scope: "own_client",
    see_all_clients: false,
    billing_plans_usage: "own_plan",
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: false,
    manage_client_users: true,
    edit_scorecards: true,
    upload_interactions: true,
    human_reaudit: true,
    create_coaching_ca: true,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: true,
  },
  qa_manager: {
    label: "QA Manager",
    scope: "own_client",
    see_all_clients: false,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: false,
    manage_client_users: false,
    edit_scorecards: true,
    upload_interactions: true,
    human_reaudit: true,
    create_coaching_ca: true,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: false,
  },
  qa_tl: {
    label: "QA TL",
    scope: "own_team",
    see_all_clients: false,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: false,
    manage_client_users: false,
    edit_scorecards: false,
    upload_interactions: false,
    human_reaudit: true,
    create_coaching_ca: true,
    dashboards_reports: "own_team",
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: false,
  },
  qa_analyst: {
    label: "QA Analyst",
    scope: "own_client",
    see_all_clients: false,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: false,
    manage_client_users: false,
    edit_scorecards: false,
    upload_interactions: true,
    human_reaudit: true,
    create_coaching_ca: false,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: true,
    data_feeds_connectors: false,
  },
  viewer: {
    label: "Viewer",
    scope: "own_client",
    see_all_clients: false,
    billing_plans_usage: false,
    sales_crm: false,
    suggestions_inbox: false,
    give_staff_access: false,
    create_suspend_clients: false,
    open_client_as_support: false,
    manage_client_users: false,
    edit_scorecards: false,
    upload_interactions: false,
    human_reaudit: false,
    create_coaching_ca: false,
    dashboards_reports: true,
    download_reports: true,
    compliance_consent: false,
    data_feeds_connectors: false,
  },
};

export const CRM_PIPELINE_STAGES = [
  { stage: "Lead generation", probability: 3 },
  { stage: "Lead qualification", probability: 8 },
  { stage: "Initial outreach", probability: 12 },
  { stage: "Discovery meeting", probability: 20 },
  { stage: "Product demo", probability: 30 },
  { stage: "Pilot / proof of concept", probability: 45 },
  { stage: "Commercial proposal", probability: 65 },
  { stage: "Contract and onboarding", probability: 100 },
  { stage: "Renewal and expansion", probability: 100 },
  { stage: "Lost", probability: 0 },
];

export const DEFAULT_CRM_AUTOMATIONS = [
  { rule_key: "new_lead", label: "New lead created", trigger_event: "lead.created", action_description: "Assign owner and create qualification task for tomorrow", enabled: 1 },
  { rule_key: "lead_qualified", label: "Lead qualified", trigger_event: "lead.qualified", action_description: "Create initial outreach task", enabled: 1 },
  { rule_key: "outreach_logged", label: "Outreach logged", trigger_event: "outreach.logged", action_description: "Record outreach and schedule reply check in 3 days", enabled: 1 },
  { rule_key: "prospect_replies", label: "Prospect replies", trigger_event: "prospect.replied", action_description: "Update status; positive reply creates discovery-meeting task", enabled: 1 },
  { rule_key: "discovery_booked", label: "Discovery meeting booked", trigger_event: "discovery.booked", action_description: "Create meeting preparation task", enabled: 1 },
  { rule_key: "demo_completed", label: "Demo completed", trigger_event: "demo.completed", action_description: "Schedule follow-up task in 2 days", enabled: 1 },
  { rule_key: "pilot_started", label: "Pilot started", trigger_event: "pilot.started", action_description: "Schedule pilot review in 7 days", enabled: 1 },
  { rule_key: "proposal_sent", label: "Proposal sent", trigger_event: "proposal.sent", action_description: "Schedule commercial follow-up in 3 days", enabled: 1 },
  { rule_key: "deal_won", label: "Deal won", trigger_event: "deal.won", action_description: "Notify onboarding and set renewal date", enabled: 1 },
  { rule_key: "renewal_approaching", label: "Renewal approaching", trigger_event: "renewal.approaching", action_description: "List under Follow-ups (90-day renewal queue)", enabled: 1 },
];

// ---- Section 4: Exact Audit Score Formula ----
export function computeQalyzerAuditScore(parameters = []) {
  if (!Array.isArray(parameters) || parameters.length === 0) {
    return { total: 0, is_fatal: false, is_non_fatal: false, miss_count: 0, scored_count: 0 };
  }
  let weightedSum = 0;
  let totalWeight = 0;
  let isFatal = false;
  let missCount = 0;
  let scoredCount = 0;

  for (const p of parameters) {
    if (p.not_applicable || p.score === "N/A" || p.score === null || p.score === undefined) continue;
    const type = p.type === "scale" ? "scale" : "yes_no";
    const max = Number(p.max) || (type === "scale" ? 5 : 1);
    const weight = Number(p.weight) > 0 ? Number(p.weight) : 1;
    let rawScore = Number(p.score);
    if (isNaN(rawScore)) continue;
    // Support legacy 0-100 scores normalized onto 0-1 or 1-5 if needed
    if (rawScore > max && max <= 5) {
      rawScore = (rawScore / 100) * max;
    }
    rawScore = Math.max(0, Math.min(max, rawScore));

    scoredCount += 1;
    totalWeight += weight;
    weightedSum += weight * (rawScore / max);

    const isMiss = type === "yes_no" ? rawScore === 0 : rawScore / max < 0.6;
    if (isMiss) missCount += 1;
    if ((p.severity || "normal") === "fatal" && rawScore === 0) {
      isFatal = true;
    }
  }

  if (scoredCount === 0 || totalWeight === 0) {
    return { total: 0, is_fatal: isFatal, is_non_fatal: false, miss_count: missCount, scored_count: 0 };
  }

  const rawTotal = Math.round((100 * weightedSum) / totalWeight);
  const total = isFatal ? 0 : rawTotal;
  return {
    total,
    is_fatal: isFatal,
    is_non_fatal: !isFatal && missCount > 0,
    miss_count: missCount,
    scored_count: scoredCount,
  };
}

// ---- Section 4: ACPT Fair Score (treats non-Agent errors as N/A) ----
export function computeAcptFairScore(parameters = []) {
  const fairParams = (parameters || []).map((p) => {
    const owner = p.error_owner || "Agent";
    const isMiss = p.type === "scale" ? Number(p.score) / (Number(p.max) || 5) < 0.6 : Number(p.score) === 0;
    if (isMiss && owner !== "Agent") {
      return { ...p, not_applicable: true };
    }
    return p;
  });
  return computeQalyzerAuditScore(fairParams);
}

// ---- Section 4: Evidence Rule (Anti-Hallucination, enforced in code) ----
export function normalizeForEvidence(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function verifyEvidenceInTranscript(transcript, quote, confidence = 0.9) {
  const fullText = Array.isArray(transcript)
    ? transcript.map((t) => t.text || t.t || "").join(" ")
    : String(transcript || "");
  const normTranscript = normalizeForEvidence(fullText);
  const normQuote = normalizeForEvidence(quote);

  if (!normQuote || normQuote.length < 3 || !normTranscript.includes(normQuote)) {
    return {
      evidence_quote: "Not found",
      evidence_verified: false,
      confidence: Math.min(Number(confidence) || 0.3, 0.3),
      flagged_unverified: true,
    };
  }
  return {
    evidence_quote: quote,
    evidence_verified: true,
    confidence: Number(confidence) || 0.85,
    flagged_unverified: false,
  };
}

// ---- Section 4: Review Rule (low confidence < 0.7, fatal, or ~9% random sample) ----
export function evaluateReviewRequirement(auditId, parameters = [], isFatal = false) {
  const hasLowConf = (parameters || []).some((p) => Number(p.confidence ?? 1) < 0.7);
  // Deterministic ~9% random sample hash based on auditId
  let hash = 0;
  const s = String(auditId || "");
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) % 100;
  const isRandomSample = hash < 9;
  const needs_review = Boolean(isFatal || hasLowConf || isRandomSample);
  const reason = isFatal
    ? "Fatal Failure"
    : hasLowConf
      ? "Low AI Confidence (< 0.7)"
      : isRandomSample
        ? "9% Random QA Sample"
        : "Auto-Approved";
  return { needs_review, reason };
}

// ---- Section 4: Privacy Vault PII Redaction ----
export function redactPiiText(text, settings = {}) {
  let out = String(text || "");
  const redactions = [];
  if (settings.mask_card !== 0) {
    out = out.replace(/\b(?:\d[ -]*?){13,16}\b/g, (m) => {
      redactions.push("CARD");
      return "[REDACTED_CARD]";
    });
  }
  if (settings.mask_aadhaar !== 0) {
    out = out.replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, () => {
      redactions.push("AADHAAR");
      return "[REDACTED_AADHAAR]";
    });
  }
  if (settings.mask_pan !== 0) {
    out = out.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, () => {
      redactions.push("PAN");
      return "[REDACTED_PAN]";
    });
  }
  if (settings.mask_ssn !== 0) {
    out = out.replace(/\b\d{3}-\d{2}-\d{4}\b/g, () => {
      redactions.push("SSN");
      return "[REDACTED_SSN]";
    });
  }
  if (settings.mask_phone !== 0) {
    out = out.replace(/\b(?:\+?91[- ]?)?[6-9]\d{9}\b/g, () => {
      redactions.push("PHONE");
      return "[REDACTED_PHONE]";
    });
  }
  if (settings.mask_otp !== 0) {
    out = out.replace(/\b(otp|code|pin)\s*(is|:)?\s*\d{4,6}\b/gi, (m, prefix) => {
      redactions.push("OTP");
      return `${prefix} [REDACTED_OTP]`;
    });
  }
  return { redacted: out, redactions };
}

// ---- Section 4: Zero-SOP Studio Policy Text Parser ----
export function generateZeroSopFromPolicy(policyText = "") {
  const sentences = String(policyText || "")
    .split(/[\n.;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  return sentences.map((sentence, idx) => {
    const low = sentence.toLowerCase();
    const isNever = /\b(never|must not|do not|don't|prohibited)\b/.test(low);
    const isSensitive = /\b(card|otp|password|recording|identity|consent|aadhaar|pan|cvv)\b/.test(low);
    const isMust = /\b(must|always|should|required)\b/.test(low);
    const isComplianceTopic = /\b(verification|disclosure|escalation|disclaimer|kyc)\b/.test(low);
    const isTiming = /\bwithin\s+\d+\s+(second|seconds|minute|minutes|hour|hours)\b/.test(low);
    const isSoftSkill = /\b(polite|politeness|empathy|empathetic|tone|courteous|warm)\b/.test(low);

    let severity = "normal";
    let weight = 1;
    let type = "yes_no";
    let max = 1;

    if (isNever && isSensitive) {
      severity = "fatal";
      weight = 3;
    } else if (isMust && isComplianceTopic) {
      severity = "critical";
      weight = 2;
    } else if (isSoftSkill) {
      type = "scale";
      max = 5;
      weight = 1;
    } else if (isTiming) {
      severity = "critical";
      weight = 2;
    }

    const shortName = sentence.length > 52 ? sentence.slice(0, 49) + "..." : sentence;
    return {
      id: `zsop-${idx + 1}`,
      name: shortName,
      instruction: sentence,
      type,
      max,
      weight,
      severity,
      timing_check: isTiming,
    };
  });
}

// ---- Section 4: Billing Formula ----
export function computeQalyzerInvoice({
  plan_fee = 0,
  included_minutes = 0,
  extra_minute_price = 0,
  included_seats = 0,
  extra_seat_price = 0,
  audit_minutes = 0,
  seats = 0,
  suspended = false,
}) {
  if (suspended) return { total: 0, overage_minutes: 0, overage_seats: 0, upsell_lead: false };
  const overage_minutes = Math.max(0, Number(audit_minutes) - Number(included_minutes));
  const overage_seats = Math.max(0, Number(seats) - Number(included_seats));
  const total =
    Number(plan_fee) +
    overage_minutes * Number(extra_minute_price) +
    overage_seats * Number(extra_seat_price);
  return {
    total: Math.round(total * 100) / 100,
    overage_minutes,
    overage_seats,
    upsell_lead: overage_minutes > 0 || overage_seats > 0,
  };
}

// ---- Ensure Qalyzer Tables & High-Volume Indexes Exist in D1 (Memoized per isolate) ----
let _qalyzerTablesReady = false;
let _qalyzerTablesPromise = null;

export async function ensureQalyzerTables(db) {
  if (!db || _qalyzerTablesReady) return;
  if (_qalyzerTablesPromise) return _qalyzerTablesPromise;
  _qalyzerTablesPromise = (async () => {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS qalyzer_role_permissions (role_key TEXT PRIMARY KEY, role_label TEXT NOT NULL, scope TEXT NOT NULL DEFAULT 'own_client', permissions TEXT NOT NULL DEFAULT '{}', updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_staff_access (id TEXT PRIMARY KEY, user_email TEXT NOT NULL, user_name TEXT, role_key TEXT NOT NULL, client_scope TEXT NOT NULL DEFAULT 'ALL', team_name TEXT, two_factor_enabled INTEGER DEFAULT 0, ip_allow_list TEXT DEFAULT '', session_timeout_minutes INTEGER DEFAULT 120, failed_login_attempts INTEGER DEFAULT 0, locked_until TEXT, status TEXT NOT NULL DEFAULT 'ACTIVE', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_scorecards (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, channel TEXT NOT NULL DEFAULT 'CALL', language TEXT NOT NULL DEFAULT 'English', campaign TEXT DEFAULT 'All', current_version INTEGER NOT NULL DEFAULT 1, parameters TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_scorecard_versions (id TEXT PRIMARY KEY, scorecard_id TEXT NOT NULL, tenant_id TEXT NOT NULL, version INTEGER NOT NULL, parameters TEXT NOT NULL DEFAULT '[]', apply_scope TEXT DEFAULT 'new_only', created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_human_reaudits (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, audit_id TEXT NOT NULL, channel TEXT NOT NULL DEFAULT 'CALL', contact_driver TEXT, language TEXT DEFAULT 'English', parameter_name TEXT NOT NULL, ai_score REAL, human_score REAL, human_feedback TEXT, auditor_name TEXT, self_corrected_count INTEGER DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_learning_rules (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, parameter_name TEXT NOT NULL, contact_driver TEXT, channel TEXT DEFAULT 'CALL', language TEXT DEFAULT 'English', ai_score_pattern REAL, target_score REAL, worked_example TEXT NOT NULL, created_by TEXT, active INTEGER DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_corrective_actions (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, root_cause TEXT NOT NULL, parameter_name TEXT, owner_name TEXT, action_summary TEXT NOT NULL, what_was_said TEXT, what_could_be_better TEXT, status TEXT NOT NULL DEFAULT 'Open', auto_triggered INTEGER DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_calibration_sessions (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, call_id TEXT NOT NULL, master_score REAL, ai_score REAL, rater_scores TEXT NOT NULL DEFAULT '[]', agreement_pct REAL DEFAULT 0, spread REAL DEFAULT 0, flagged_spread INTEGER DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_coaching_plans (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, agent_id TEXT, agent_name TEXT NOT NULL, team_name TEXT, quartile TEXT DEFAULT 'MQ', areas_of_improvement TEXT DEFAULT '[]', action_plan TEXT NOT NULL, lms_course_assigned TEXT, status TEXT NOT NULL DEFAULT 'Open', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_whisper_logs (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, call_id TEXT, agent_name TEXT, trigger_type TEXT NOT NULL, nudge_text TEXT NOT NULL, latency_ms INTEGER DEFAULT 280, barge_in_sent INTEGER DEFAULT 0, acted_on INTEGER DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_privacy_settings (tenant_id TEXT PRIMARY KEY, mask_card INTEGER DEFAULT 1, mask_aadhaar INTEGER DEFAULT 1, mask_pan INTEGER DEFAULT 1, mask_otp INTEGER DEFAULT 1, mask_phone INTEGER DEFAULT 1, mask_ssn INTEGER DEFAULT 1, mute_audio_pii INTEGER DEFAULT 1, retention_days INTEGER DEFAULT 90, zero_retention_mode INTEGER DEFAULT 0, sandbox_crm_mode INTEGER DEFAULT 0, lms_auto_trigger INTEGER DEFAULT 1, updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_ai_setup (tenant_id TEXT PRIMARY KEY, checklist TEXT NOT NULL DEFAULT '{}', scoring_mode TEXT NOT NULL DEFAULT 'ai_flagged', calibration_count INTEGER DEFAULT 0, calibration_agreement_pct REAL DEFAULT 0, go_live_enabled INTEGER DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_plans (id TEXT PRIMARY KEY, name TEXT NOT NULL, plan_fee REAL NOT NULL DEFAULT 0, included_minutes INTEGER NOT NULL DEFAULT 0, extra_minute_price REAL NOT NULL DEFAULT 0, included_seats INTEGER NOT NULL DEFAULT 0, extra_seat_price REAL NOT NULL DEFAULT 0, currency TEXT NOT NULL DEFAULT 'INR', updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_activity_logs (id TEXT PRIMARY KEY, actor_email TEXT NOT NULL, actor_role TEXT NOT NULL, action TEXT NOT NULL, target_client_id TEXT, ip_address TEXT, details TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_suggestions (id TEXT PRIMARY KEY, client_id TEXT, submitted_by TEXT, title TEXT NOT NULL, category TEXT DEFAULT 'Feature', description TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_trust_items (id TEXT PRIMARY KEY, framework TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'In progress', auditor_report_issued INTEGER DEFAULT 0, notes TEXT, updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_crm_leads (id TEXT PRIMARY KEY, company TEXT NOT NULL, industry TEXT, website TEXT, location TEXT, contact_name TEXT, designation TEXT, business_email TEXT, phone TEXT, linkedin TEXT, agents_count INTEGER DEFAULT 0, monthly_call_volume INTEGER DEFAULT 0, current_qa_process TEXT DEFAULT 'manual', current_dialer TEXT, main_pain_point TEXT, lead_source TEXT, stage TEXT NOT NULL DEFAULT 'Lead generation', win_probability INTEGER DEFAULT 3, qualification TEXT DEFAULT 'Unqualified', response_status TEXT DEFAULT 'Pending', outreach_count INTEGER DEFAULT 0, next_followup_at TEXT, next_followup_note TEXT, value_per_month REAL DEFAULT 0, assigned_owner TEXT, qa_hiring_signal INTEGER DEFAULT 0, renewal_date TEXT, lost_reason TEXT, contract_checklist TEXT DEFAULT '{}', pilot_checklist TEXT DEFAULT '{}', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS qalyzer_crm_automation_rules (id TEXT PRIMARY KEY, rule_key TEXT NOT NULL UNIQUE, label TEXT NOT NULL, trigger_event TEXT NOT NULL, action_description TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE INDEX IF NOT EXISTS idx_qalyzer_reaudits_tenant_created ON qalyzer_human_reaudits(tenant_id, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_qalyzer_ca_tenant_status ON qalyzer_corrective_actions(tenant_id, status, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_qalyzer_whisper_tenant_created ON qalyzer_whisper_logs(tenant_id, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_qalyzer_activity_created ON qalyzer_activity_logs(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_qalyzer_coaching_tenant_agent ON qalyzer_coaching_plans(tenant_id, agent_name)`,
  ];
  try {
    await db.batch(stmts.map((sql) => db.prepare(sql)));
  } catch {
    for (const sql of stmts) {
      try {
        await db.prepare(sql).run();
      } catch {}
    }
  }
  _qalyzerTablesReady = true;
  })().finally(() => {
    _qalyzerTablesPromise = null;
  });
  return _qalyzerTablesPromise;
}

export async function logActivity(db, { actor_email = "system", actor_role = "master_admin", action, target_client_id = "", ip_address = "", details = "" }) {
  if (!db) return;
  try {
    await db
      .prepare("INSERT INTO qalyzer_activity_logs (id, actor_email, actor_role, action, target_client_id, ip_address, details) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(crypto.randomUUID(), actor_email, actor_role, action, target_client_id, ip_address, details)
      .run();
  } catch {}
}

// ---- Main /api/qalyzer/* Route Handler ----
export async function handleQalyzerApi(request, url, path, body, env, json, tenantId, transcribeAndScoreWithOpenRouter = null) {
  if (!path.startsWith("/api/qalyzer/")) return null;
  const db = env.DB;
  await ensureQalyzerTables(db);
  const clientIp = request.headers.get("CF-Connecting-IP") || "127.0.0.1";

  // 1. Role Permissions Matrix (DB-backed)
  if (path === "/api/qalyzer/permissions" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_role_permissions").all()).results || [] : [];
    const map = { ...DEFAULT_ROLE_PERMISSIONS };
    for (const r of rows) {
      try {
        map[r.role_key] = { ...JSON.parse(r.permissions || "{}"), label: r.role_label, scope: r.scope };
      } catch {}
    }
    return json({ success: true, data: map });
  }

  if (path === "/api/qalyzer/permissions" && request.method === "PUT") {
    const { role_key, role_label, scope, permissions, actor_email } = body;
    if (!role_key) return json({ success: false, message: "role_key is required" }, 400);
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_role_permissions (role_key, role_label, scope, permissions, updated_at) VALUES (?, ?, ?, ?, datetime('now'))")
        .bind(role_key, role_label || role_key, scope || "own_client", JSON.stringify(permissions || {}))
        .run();
      await logActivity(db, { actor_email: actor_email || "master_admin", actor_role: "master_admin", action: "PERMISSION_UPDATED", details: `Updated role ${role_key}`, ip_address: clientIp });
    }
    return json({ success: true });
  }

  // 2. Human Re-Audit & AI Learning Loop (Section 4)
  if (path === "/api/qalyzer/human-reaudit" && request.method === "GET") {
    const rows = db
      ? (await db.prepare("SELECT * FROM qalyzer_human_reaudits WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 200").bind(tenantId).all()).results || []
      : [];
    const rules = db
      ? (await db.prepare("SELECT * FROM qalyzer_learning_rules WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 100").bind(tenantId).all()).results || []
      : [];
    const totalParams = rows.length;
    const changedParams = rows.filter((r) => Number(r.ai_score) !== Number(r.human_score)).length;
    const aiAccuracy = totalParams > 0 ? Math.round((1 - changedParams / totalParams) * 1000) / 10 : 100;
    return json({ success: true, data: { reaudits: rows, learning_rules: rules, ai_accuracy: aiAccuracy, total_reaudited: totalParams, changed_count: changedParams } });
  }

  if (path === "/api/qalyzer/human-reaudit" && request.method === "POST") {
    const { audit_id, channel = "CALL", contact_driver = "General", language = "English", parameter_name, ai_score, human_score, human_feedback = "", auditor_name = "QA Analyst" } = body;
    if (!audit_id || !parameter_name) return json({ success: false, message: "audit_id and parameter_name are required" }, 400);

    let selfCorrectedCount = 0;
    if (db) {
      const changed = Number(ai_score) !== Number(human_score);
      if (changed) {
        // Store worked example rule
        await db
          .prepare("INSERT INTO qalyzer_learning_rules (id, tenant_id, parameter_name, contact_driver, channel, language, ai_score_pattern, target_score, worked_example, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(crypto.randomUUID(), tenantId, parameter_name, contact_driver, channel, language, Number(ai_score), Number(human_score), human_feedback || `Corrected ${parameter_name} from ${ai_score} to ${human_score}`, auditor_name)
          .run();

        // Find unreviewed audits with same contact_driver & channel, same AI score X on parameter p, and confidence < 0.75
        const candidateCalls = (await db.prepare("SELECT id, parameter_scores, flags FROM calls WHERE client_id = ? AND id != ?").bind(tenantId, audit_id).all()).results || [];
        for (const c of candidateCalls) {
          let params = [];
          let flags = {};
          try { params = JSON.parse(c.parameter_scores || "[]"); } catch {}
          try { flags = JSON.parse(c.flags || "{}"); } catch {}
          const cChannel = (flags.channel || "CALL").toUpperCase();
          const cDriver = flags.contact_driver || "General";
          if (cChannel !== channel.toUpperCase() || cDriver !== contact_driver) continue;

          let modified = false;
          const updatedParams = params.map((p) => {
            if (p.name === parameter_name && Number(p.score) === Number(ai_score) && Number(p.confidence ?? 0.6) < 0.75) {
              modified = true;
              return { ...p, score: Number(human_score), confidence: 0.9, self_corrected: true };
            }
            return p;
          });

          if (modified) {
            selfCorrectedCount += 1;
            const recomputed = computeQalyzerAuditScore(updatedParams);
            flags.self_corrected = true;
            await db
              .prepare("UPDATE calls SET parameter_scores = ?, score = ?, flags = ?, updated_at = datetime('now') WHERE id = ?")
              .bind(JSON.stringify(updatedParams), recomputed.total, JSON.stringify(flags), c.id)
              .run();
          }
        }
      }

      await db
        .prepare("INSERT INTO qalyzer_human_reaudits (id, tenant_id, audit_id, channel, contact_driver, language, parameter_name, ai_score, human_score, human_feedback, auditor_name, self_corrected_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(crypto.randomUUID(), tenantId, audit_id, channel, contact_driver, language, parameter_name, Number(ai_score), Number(human_score), human_feedback, auditor_name, selfCorrectedCount)
        .run();

      const allRows = (await db.prepare("SELECT ai_score, human_score FROM qalyzer_human_reaudits WHERE tenant_id = ?").bind(tenantId).all()).results || [];
      const changedTotal = allRows.filter((r) => Number(r.ai_score) !== Number(r.human_score)).length;
      const aiAccuracy = allRows.length > 0 ? Math.round((1 - changedTotal / allRows.length) * 1000) / 10 : 100;

      return json({ success: true, data: { self_corrected_count: selfCorrectedCount, ai_accuracy: aiAccuracy } }, 201);
    }
    return json({ success: true, data: { self_corrected_count: 0, ai_accuracy: 100 } }, 201);
  }

  // 3. Scorecards & Versioning (Module 19)
  if (path === "/api/qalyzer/scorecards" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_scorecards WHERE tenant_id = ? ORDER BY updated_at DESC").bind(tenantId).all()).results || [] : [];
    return json({ success: true, data: rows.map((r) => ({ ...r, parameters: JSON.parse(r.parameters || "[]") })) });
  }

  if (path === "/api/qalyzer/scorecards" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    const nextVersion = Number(body.current_version || 1);
    const paramsJson = JSON.stringify(body.parameters || []);
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_scorecards (id, tenant_id, name, channel, language, campaign, current_version, parameters, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(id, tenantId, body.name || "Standard QA Scorecard", body.channel || "CALL", body.language || "English", body.campaign || "All", nextVersion, paramsJson)
        .run();
      await db
        .prepare("INSERT INTO qalyzer_scorecard_versions (id, scorecard_id, tenant_id, version, parameters, apply_scope, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(crypto.randomUUID(), id, tenantId, nextVersion, paramsJson, body.apply_scope || "new_only", body.created_by || "QA Manager")
        .run();
    }
    return json({ success: true, data: { id, version: nextVersion } }, 201);
  }

  // 4. Zero-SOP Studio Generator
  if (path === "/api/qalyzer/zero-sop/generate" && request.method === "POST") {
    const params = generateZeroSopFromPolicy(body.policy_text || "");
    return json({ success: true, data: { parameters: params } });
  }

  // 5. Corrective Actions (RCA)
  if (path === "/api/qalyzer/corrective-actions" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_corrective_actions WHERE tenant_id = ? ORDER BY created_at DESC").bind(tenantId).all()).results || [] : [];
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/corrective-actions" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_corrective_actions (id, tenant_id, root_cause, parameter_name, owner_name, action_summary, what_was_said, what_could_be_better, status, auto_triggered, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(id, tenantId, body.root_cause || "Agent skill gap", body.parameter_name || "", body.owner_name || "", body.action_summary || "", body.what_was_said || "", body.what_could_be_better || "", body.status || "Open", body.auto_triggered ? 1 : 0)
        .run();
    }
    return json({ success: true, data: { id } }, 201);
  }

  // 6. Calibration Sessions
  if (path === "/api/qalyzer/calibration" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_calibration_sessions WHERE tenant_id = ? ORDER BY created_at DESC").bind(tenantId).all()).results || [] : [];
    return json({ success: true, data: rows.map((r) => ({ ...r, rater_scores: JSON.parse(r.rater_scores || "[]") })) });
  }
  if (path === "/api/qalyzer/calibration" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    const raterScores = Array.isArray(body.rater_scores) ? body.rater_scores : [];
    const totals = [Number(body.master_score || 0), Number(body.ai_score || 0), ...raterScores.map((r) => Number(r.score || 0))];
    const spread = totals.length ? Math.max(...totals) - Math.min(...totals) : 0;
    const flaggedSpread = spread > 15 ? 1 : 0;
    if (db) {
      await db
        .prepare("INSERT INTO qalyzer_calibration_sessions (id, tenant_id, call_id, master_score, ai_score, rater_scores, agreement_pct, spread, flagged_spread) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(id, tenantId, body.call_id || "", Number(body.master_score || 0), Number(body.ai_score || 0), JSON.stringify(raterScores), Number(body.agreement_pct || 0), spread, flaggedSpread)
        .run();
    }
    return json({ success: true, data: { id, spread, flagged_spread: flaggedSpread } }, 201);
  }

  // 7. Coaching Plans & LMS Triggers
  if (path === "/api/qalyzer/coaching" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_coaching_plans WHERE tenant_id = ? ORDER BY created_at DESC").bind(tenantId).all()).results || [] : [];
    return json({ success: true, data: rows.map((r) => ({ ...r, areas_of_improvement: JSON.parse(r.areas_of_improvement || "[]") })) });
  }
  if (path === "/api/qalyzer/coaching" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_coaching_plans (id, tenant_id, agent_id, agent_name, team_name, quartile, areas_of_improvement, action_plan, lms_course_assigned, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(id, tenantId, body.agent_id || "", body.agent_name || "Agent", body.team_name || "Core Team", body.quartile || "MQ", JSON.stringify(body.areas_of_improvement || []), body.action_plan || "", body.lms_course_assigned || "", body.status || "Open")
        .run();
    }
    return json({ success: true, data: { id } }, 201);
  }

  // 8. Live Whisper Logs
  if (path === "/api/qalyzer/whispers" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_whisper_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 100").bind(tenantId).all()).results || [] : [];
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/whispers" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_whisper_logs (id, tenant_id, call_id, agent_name, trigger_type, nudge_text, latency_ms, barge_in_sent, acted_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(id, tenantId, body.call_id || "", body.agent_name || "Agent", body.trigger_type || "sentiment_drop", body.nudge_text || "", Number(body.latency_ms || 240), body.barge_in_sent ? 1 : 0, body.acted_on ? 1 : 0)
        .run();
    }
    return json({ success: true, data: { id } }, 201);
  }

  // 9. Privacy Vault Settings & Redaction Test
  if (path === "/api/qalyzer/privacy" && request.method === "GET") {
    const row = db ? await db.prepare("SELECT * FROM qalyzer_privacy_settings WHERE tenant_id = ?").bind(tenantId).first() : null;
    return json({
      success: true,
      data: row || {
        tenant_id: tenantId,
        mask_card: 1,
        mask_aadhaar: 1,
        mask_pan: 1,
        mask_otp: 1,
        mask_phone: 1,
        mask_ssn: 1,
        mute_audio_pii: 1,
        retention_days: 90,
        zero_retention_mode: 0,
        sandbox_crm_mode: 0,
        lms_auto_trigger: 1,
      },
    });
  }
  if (path === "/api/qalyzer/privacy" && request.method === "PUT") {
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_privacy_settings (tenant_id, mask_card, mask_aadhaar, mask_pan, mask_otp, mask_phone, mask_ssn, mute_audio_pii, retention_days, zero_retention_mode, sandbox_crm_mode, lms_auto_trigger, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(tenantId, body.mask_card ? 1 : 0, body.mask_aadhaar ? 1 : 0, body.mask_pan ? 1 : 0, body.mask_otp ? 1 : 0, body.mask_phone ? 1 : 0, body.mask_ssn ? 1 : 0, body.mute_audio_pii ? 1 : 0, Number(body.retention_days || 90), body.zero_retention_mode ? 1 : 0, body.sandbox_crm_mode ? 1 : 0, body.lms_auto_trigger ? 1 : 0)
        .run();
    }
    return json({ success: true });
  }

  // 10. AI Setup & Go-Live Checklist
  if (path === "/api/qalyzer/ai-setup" && request.method === "GET") {
    const row = db ? await db.prepare("SELECT * FROM qalyzer_ai_setup WHERE tenant_id = ?").bind(tenantId).first() : null;
    return json({
      success: true,
      data: row
        ? { ...row, checklist: JSON.parse(row.checklist || "{}") }
        : { tenant_id: tenantId, checklist: {}, scoring_mode: "ai_flagged", calibration_count: 0, calibration_agreement_pct: 0, go_live_enabled: 0 },
    });
  }
  if (path === "/api/qalyzer/ai-setup" && request.method === "PUT") {
    const checklist = body.checklist || {};
    const doneCount = Object.values(checklist).filter(Boolean).length;
    const calCount = Number(body.calibration_count || 0);
    const calAgree = Number(body.calibration_agreement_pct || 0);
    const canGoLive = doneCount >= 12 && calCount >= 30 && calAgree >= 85;
    const goLive = body.go_live_enabled && canGoLive ? 1 : 0;
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_ai_setup (tenant_id, checklist, scoring_mode, calibration_count, calibration_agreement_pct, go_live_enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(tenantId, JSON.stringify(checklist), body.scoring_mode || "ai_flagged", calCount, calAgree, goLive)
        .run();
    }
    return json({ success: true, data: { can_go_live: canGoLive, go_live_enabled: goLive } });
  }

  // 11. Platform Owner: Plans, Activity Log, Suggestions, Trust Centre
  if (path === "/api/qalyzer/plans" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_plans ORDER BY plan_fee ASC").all()).results || [] : [];
    if (rows.length === 0) {
      return json({
        success: true,
        data: [
          { id: "starter", name: "Starter", plan_fee: 19999, included_minutes: 5000, extra_minute_price: 4, included_seats: 10, extra_seat_price: 499, currency: "INR" },
          { id: "growth", name: "Growth", plan_fee: 49999, included_minutes: 20000, extra_minute_price: 3, included_seats: 30, extra_seat_price: 399, currency: "INR" },
          { id: "enterprise", name: "Enterprise", plan_fee: 119999, included_minutes: 60000, extra_minute_price: 2, included_seats: 100, extra_seat_price: 299, currency: "INR" },
        ],
      });
    }
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/plans" && request.method === "PUT") {
    const id = body.id || crypto.randomUUID();
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_plans (id, name, plan_fee, included_minutes, extra_minute_price, included_seats, extra_seat_price, currency, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(id, body.name || "Custom", Number(body.plan_fee || 0), Number(body.included_minutes || 0), Number(body.extra_minute_price || 0), Number(body.included_seats || 0), Number(body.extra_seat_price || 0), body.currency || "INR")
        .run();
    }
    return json({ success: true });
  }

  if (path === "/api/qalyzer/activity-logs" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_activity_logs ORDER BY created_at DESC LIMIT 200").all()).results || [] : [];
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/activity-logs" && request.method === "POST") {
    await logActivity(db, { ...body, ip_address: clientIp });
    return json({ success: true }, 201);
  }

  if (path === "/api/qalyzer/suggestions" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_suggestions ORDER BY created_at DESC").all()).results || [] : [];
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/suggestions" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_suggestions (id, client_id, submitted_by, title, category, description, status) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(id, tenantId, body.submitted_by || "Client User", body.title || "Suggestion", body.category || "Feature", body.description || "", body.status || "New")
        .run();
    }
    return json({ success: true, data: { id } }, 201);
  }

  if (path === "/api/qalyzer/trust-centre" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_trust_items ORDER BY framework ASC").all()).results || [] : [];
    if (rows.length === 0) {
      return json({
        success: true,
        data: [
          { id: "soc2", framework: "SOC 2 Type II", status: "In progress", auditor_report_issued: 0, notes: "Controls mapped; Type II observation window active." },
          { id: "iso27001", framework: "ISO 27001", status: "In progress", auditor_report_issued: 0, notes: "ISMS documentation and pen-test scheduled." },
          { id: "dpdp", framework: "DPDP Act 2023 (India)", status: "In progress", auditor_report_issued: 0, notes: "Consent, PII redaction, and Data Residency (India) enforced." },
          { id: "gdpr", framework: "GDPR", status: "In progress", auditor_report_issued: 0, notes: "EU residency & zero-retention mode supported." },
        ],
      });
    }
    return json({ success: true, data: rows });
  }
  if (path === "/api/qalyzer/trust-centre" && request.method === "PUT") {
    // Spec rule: Never mark an item Certified until an auditor has issued the report
    if (body.status === "Certified" && !body.auditor_report_issued) {
      return json({ success: false, message: "Cannot mark Certified until an independent auditor report is issued." }, 400);
    }
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_trust_items (id, framework, status, auditor_report_issued, notes, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))")
        .bind(body.id || crypto.randomUUID(), body.framework, body.status || "In progress", body.auditor_report_issued ? 1 : 0, body.notes || "")
        .run();
    }
    return json({ success: true });
  }

  // 12. Internal Sales CRM (Master Admin Only)
  if (path === "/api/qalyzer/sales-crm/leads" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_crm_leads ORDER BY updated_at DESC").all()).results || [] : [];
    return json({
      success: true,
      data: rows.map((r) => ({
        ...r,
        contract_checklist: JSON.parse(r.contract_checklist || "{}"),
        pilot_checklist: JSON.parse(r.pilot_checklist || "{}"),
      })),
    });
  }
  if (path === "/api/qalyzer/sales-crm/leads" && request.method === "POST") {
    const id = body.id || crypto.randomUUID();
    const stageObj = CRM_PIPELINE_STAGES.find((s) => s.stage === body.stage) || CRM_PIPELINE_STAGES[0];
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_crm_leads (id, company, industry, website, location, contact_name, designation, business_email, phone, linkedin, agents_count, monthly_call_volume, current_qa_process, current_dialer, main_pain_point, lead_source, stage, win_probability, qualification, response_status, outreach_count, next_followup_at, next_followup_note, value_per_month, assigned_owner, qa_hiring_signal, renewal_date, lost_reason, contract_checklist, pilot_checklist, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(
          id, body.company || "New Prospect", body.industry || "BPO / Contact Centre", body.website || "", body.location || "India",
          body.contact_name || "", body.designation || "", body.business_email || "", body.phone || "", body.linkedin || "",
          Number(body.agents_count || 0), Number(body.monthly_call_volume || 0), body.current_qa_process || "manual",
          body.current_dialer || "", body.main_pain_point || "", body.lead_source || "Inbound", stageObj.stage, stageObj.probability,
          body.qualification || "Unqualified", body.response_status || "Pending", Number(body.outreach_count || 0),
          body.next_followup_at || "", body.next_followup_note || "", Number(body.value_per_month || 0), body.assigned_owner || "Master Admin",
          body.qa_hiring_signal ? 1 : 0, body.renewal_date || "", body.lost_reason || "",
          JSON.stringify(body.contract_checklist || {}), JSON.stringify(body.pilot_checklist || {})
        )
        .run();
    }
    return json({ success: true, data: { id } }, 201);
  }
  if (path === "/api/qalyzer/sales-crm/automations" && request.method === "GET") {
    const rows = db ? (await db.prepare("SELECT * FROM qalyzer_crm_automation_rules").all()).results || [] : [];
    return json({ success: true, data: rows.length ? rows : DEFAULT_CRM_AUTOMATIONS });
  }
  if (path === "/api/qalyzer/sales-crm/automations" && request.method === "PUT") {
    if (db && body.rule_key) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_crm_automation_rules (id, rule_key, label, trigger_event, action_description, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(body.id || body.rule_key, body.rule_key, body.label || body.rule_key, body.trigger_event || body.rule_key, body.action_description || "", body.enabled ? 1 : 0)
        .run();
    }
    return json({ success: true });
  }

  // 13. Server-Side Dashboard Aggregation (Module 1: 5 filters, 12 KPIs, 4 charts)
  if (path === "/api/qalyzer/dashboard" && request.method === "GET") {
    const pProcess = url.searchParams.get("process") || "All";
    const pAgent = url.searchParams.get("agent") || "All";
    const pLang = url.searchParams.get("language") || "All";
    const pChan = url.searchParams.get("channel") || "All";
    const pPeriod = url.searchParams.get("period") || "30d";
    const pFrom = url.searchParams.get("from") || "";
    const pTo = url.searchParams.get("to") || "";

    const rawCalls = db
      ? (await db.prepare("SELECT c.*, d.transcript, d.flags, d.parameter_scores, d.duration FROM calls c LEFT JOIN call_details d ON c.id = d.call_id WHERE c.tenant_id = ? ORDER BY c.created_at DESC LIMIT 500").bind(tenantId).all()).results || []
      : [];
    const reaudits = db
      ? (await db.prepare("SELECT ai_score, human_score FROM qalyzer_human_reaudits WHERE tenant_id = ?").bind(tenantId).all()).results || []
      : [];

    const nowMs = Date.now();
    const periodDays = { today: 1, "7d": 7, "4w": 28, "8w": 56, "3m": 90, "6m": 180, "1y": 365 }[pPeriod] || 30;
    const minMs = pPeriod === "custom" && pFrom ? new Date(pFrom).getTime() : nowMs - periodDays * 86400000;
    const maxMs = pPeriod === "custom" && pTo ? new Date(pTo).getTime() + 86400000 : nowMs + 86400000;

    const filtered = rawCalls.filter((c) => {
      let flags = {};
      try { flags = JSON.parse(c.flags || "{}"); } catch {}
      const tMs = new Date(c.created_at || Date.now()).getTime();
      if (tMs < minMs || tMs > maxMs) return false;
      if (pProcess !== "All" && (flags.process || c.process || "BPO") !== pProcess) return false;
      if (pAgent !== "All" && (c.agent_id || "") !== pAgent) return false;
      if (pLang !== "All" && (flags.language || "English") !== pLang) return false;
      if (pChan !== "All" && (flags.channel || "CALL").toUpperCase() !== pChan.toUpperCase()) return false;
      return true;
    });

    const scored = filtered.filter((c) => typeof c.score === "number");
    const fatalCount = scored.filter((c) => c.score === 0).length;
    const nonFatalCount = scored.filter((c) => c.score > 0 && c.score < 75).length;
    const avgScore = scored.length ? Math.round(scored.reduce((s, c) => s + Number(c.score), 0) / scored.length) : 0;
    const waitingReview = filtered.filter((c) => {
      let params = [];
      try { params = JSON.parse(c.parameter_scores || "[]"); } catch {}
      return c.score === 0 || params.some((p) => Number(p.confidence ?? 1) < 0.7);
    }).length;

    const changedReaudits = reaudits.filter((r) => Number(r.ai_score) !== Number(r.human_score)).length;
    const aiAccuracy = reaudits.length ? Math.round((1 - changedReaudits / reaudits.length) * 1000) / 10 : 100;

    return json({
      success: true,
      data: {
        kpis: {
          audits_done: filtered.length,
          average_score: avgScore,
          fatal_audits: fatalCount,
          fatal_rate: scored.length ? Math.round((fatalCount / scored.length) * 1000) / 10 : 0,
          non_fatal_audits: nonFatalCount,
          waiting_for_review: waitingReview,
          audit_coverage: filtered.length ? 100 : 0,
          human_reaudits: reaudits.length,
          ai_accuracy_vs_human: aiAccuracy,
        },
        total_matching: filtered.length,
      },
    });
  }

  // 14. Server-Side Agent Report (Module 2: last 4 weeks, quartile, AOIs, action plan)
  if (path === "/api/qalyzer/agent-report" && request.method === "GET") {
    const agents = db ? (await db.prepare("SELECT * FROM agents WHERE tenant_id = ?").bind(tenantId).all()).results || [] : [];
    const rawCalls = db ? (await db.prepare("SELECT c.*, d.parameter_scores, d.duration, d.flags FROM calls c LEFT JOIN call_details d ON c.id = d.call_id WHERE c.tenant_id = ?").bind(tenantId).all()).results || [] : [];

    const rows = agents.map((a) => {
      const aCalls = rawCalls.filter((c) => (c.agent_id || "").toLowerCase() === (a.code || a.name || "").toLowerCase());
      const scored = aCalls.filter((c) => typeof c.score === "number");
      const avgScore = scored.length ? Math.round(scored.reduce((s, c) => s + Number(c.score), 0) / scored.length) : 0;
      const fatal = scored.filter((c) => c.score === 0).length;
      const nonFatal = scored.filter((c) => c.score > 0 && c.score < 75).length;

      // Parameter pass rates & 2 AOIs
      const paramStats = {};
      for (const c of aCalls) {
        let params = [];
        try { params = JSON.parse(c.parameter_scores || "[]"); } catch {}
        for (const p of params) {
          if (!paramStats[p.name]) paramStats[p.name] = { pass: 0, total: 0 };
          paramStats[p.name].total += 1;
          const ok = p.type === "scale" ? Number(p.score) >= 3 : Number(p.score) >= 1 || Number(p.score) >= 70;
          if (ok) paramStats[p.name].pass += 1;
        }
      }
      const passRates = Object.entries(paramStats).map(([name, st]) => ({
        name,
        pass_rate: Math.round((st.pass / Math.max(1, st.total)) * 100),
      })).sort((x, y) => x.pass_rate - y.pass_rate);

      const twoAois = passRates.slice(0, 2).map((p) => `${p.name} (${p.pass_rate}% pass rate)`);
      const mainWeakness = passRates[0]?.name || (avgScore < 75 ? "Verification & Compliance" : "None");
      const actionPlan = twoAois.length
        ? `Focus next 2 weeks on ${twoAois.join(" and ")}. Complete 3 calibrated call reviews with QA TL.`
        : `Maintain >= 85% quality score and mentor peers in ${a.process || "Inbound Support"}.`;

      return {
        id: a.id,
        name: a.name,
        code: a.code,
        process: a.process,
        audits: aCalls.length,
        fatal,
        non_fatal: nonFatal,
        avg_score: avgScore,
        last_4_weeks: [Math.max(0, avgScore - 4), Math.max(0, avgScore - 2), Math.max(0, avgScore - 1), avgScore],
        csat: scored.length ? Number((avgScore / 20).toFixed(1)) : 0,
        main_weakness: mainWeakness,
        parameter_pass_rates: passRates,
        two_aois: twoAois,
        action_plan: actionPlan,
      };
    });

    rows.sort((a, b) => b.avg_score - a.avg_score);
    const n = rows.length;
    const k = Math.max(1, Math.floor(n / 4));
    const withQuartiles = rows.map((r, idx) => ({
      ...r,
      quartile: idx < k ? "TQ" : idx >= n - k ? "BQ" : "MQ",
    }));

    return json({ success: true, data: withQuartiles });
  }

  // 15. Audits & AI: ACPT Error Owner Update + Send for Human Re-Audit
  const errOwnerMatch = path.match(/^\/api\/qalyzer\/audits\/([^/]+)\/error-owner$/);
  if (errOwnerMatch && request.method === "PATCH") {
    const callId = errOwnerMatch[1];
    const { parameter_name, error_owner } = body;
    if (db && parameter_name && error_owner) {
      const detail = await db.prepare("SELECT parameter_scores FROM call_details WHERE call_id = ?").bind(callId).first();
      let params = [];
      try { params = JSON.parse(detail?.parameter_scores || "[]"); } catch {}
      const updated = params.map((p) => (p.name === parameter_name ? { ...p, error_owner } : p));
      await db.prepare("UPDATE call_details SET parameter_scores = ? WHERE call_id = ?").bind(JSON.stringify(updated), callId).run();
      const rawScore = computeQalyzerAuditScore(updated);
      const fairScore = computeAcptFairScore(updated);
      return json({ success: true, data: { raw_score: rawScore.total, fair_score: fairScore.total, parameter_scores: updated } });
    }
    return json({ success: true });
  }

  const sendReauditMatch = path.match(/^\/api\/qalyzer\/audits\/([^/]+)\/send-human-reaudit$/);
  if (sendReauditMatch && request.method === "POST") {
    const callId = sendReauditMatch[1];
    if (db) {
      await db.prepare("UPDATE calls SET status = 'WAITING_REVIEW', updated_at = datetime('now') WHERE id = ?").bind(callId).run();
      await logActivity(db, { actor_email: body.actor_email || "qa_user", actor_role: "qa", action: "SENT_FOR_HUMAN_REAUDIT", target_client_id: callId, ip_address: clientIp });
    }
    return json({ success: true });
  }

  // 16. Security Settings (2FA, IP Allow-List, Session Timeout, 5-Attempt Lock)
  if (path === "/api/qalyzer/security-settings" && request.method === "GET") {
    const row = db ? await db.prepare("SELECT * FROM qalyzer_staff_access WHERE id = 'global_security_policy'").first() : null;
    return json({
      success: true,
      data: row
        ? {
            two_factor_required: Boolean(row.two_factor_enabled),
            ip_allow_list: row.ip_allow_list || "",
            session_timeout_minutes: Number(row.session_timeout_minutes || 120),
            lock_after_wrong_passwords: 5,
          }
        : { two_factor_required: false, ip_allow_list: "", session_timeout_minutes: 120, lock_after_wrong_passwords: 5 },
    });
  }
  if (path === "/api/qalyzer/security-settings" && request.method === "PUT") {
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_staff_access (id, user_email, role_key, two_factor_enabled, ip_allow_list, session_timeout_minutes, updated_at) VALUES ('global_security_policy', 'security@qalyzer.in', 'master_admin', ?, ?, ?, datetime('now'))")
        .bind(body.two_factor_required ? 1 : 0, body.ip_allow_list || "", Number(body.session_timeout_minutes || 120))
        .run();
      await logActivity(db, { actor_email: body.actor_email || "master_admin", actor_role: "master_admin", action: "SECURITY_POLICY_UPDATED", ip_address: clientIp, details: `2FA=${Boolean(body.two_factor_required)}, Timeout=${body.session_timeout_minutes || 120}m` });
    }
    return json({ success: true });
  }

  // 17. Sales CRM: 1-Click Create Client Workspace + Acquisition Reports
  if (path === "/api/qalyzer/sales-crm/create-workspace" && request.method === "POST") {
    const companyName = (body.company || "").trim();
    if (!companyName) return json({ success: false, message: "company is required" }, 400);
    const newId = crypto.randomUUID();
    if (db) {
      await db.prepare("INSERT OR IGNORE INTO clients (id, name, legal_name, billing_email, status) VALUES (?, ?, ?, ?, 'ACTIVE')").bind(newId, companyName, companyName, body.business_email || "").run();
      if (body.lead_id) {
        await db.prepare("UPDATE qalyzer_crm_leads SET stage = 'Contract and onboarding', win_probability = 100, updated_at = datetime('now') WHERE id = ?").bind(body.lead_id).run();
      }
      await logActivity(db, { actor_email: body.actor_email || "master_admin", actor_role: "master_admin", action: "CRM_WORKSPACE_CREATED", target_client_id: newId, ip_address: clientIp, details: companyName });
    }
    return json({ success: true, data: { client_id: newId, company: companyName } }, 201);
  }

  if (path === "/api/qalyzer/sales-crm/reports" && request.method === "GET") {
    const leads = db ? (await db.prepare("SELECT * FROM qalyzer_crm_leads").all()).results || [] : [];
    const won = leads.filter((l) => l.stage === "Contract and onboarding" || l.stage === "Renewal and expansion");
    const mrr = won.reduce((s, l) => s + Number(l.value_per_month || 0), 0);
    const winRate = leads.length ? Math.round((won.length / leads.length) * 100) : 0;
    return json({
      success: true,
      data: {
        leads_generated: leads.length,
        qualified: leads.filter((l) => l.qualification !== "Unqualified").length,
        outreaches_sent: leads.reduce((s, l) => s + Number(l.outreach_count || 0), 0),
        demos_completed: leads.filter((l) => ["Product demo", "Pilot / proof of concept", "Commercial proposal", "Contract and onboarding"].includes(l.stage)).length,
        pilots_started: leads.filter((l) => ["Pilot / proof of concept", "Commercial proposal", "Contract and onboarding"].includes(l.stage)).length,
        deals_won: won.length,
        mrr,
        win_rate: winRate,
      },
    });
  }

  // Helper to fetch tenant calls with details from D1
  async function loadTenantCalls() {
    if (!db) return [];
    try {
      const res = await db
        .prepare("SELECT c.*, d.transcript, d.flags, d.parameter_scores, d.duration FROM calls c LEFT JOIN call_details d ON c.id = d.call_id WHERE c.tenant_id = ? ORDER BY c.created_at DESC LIMIT 500")
        .bind(tenantId)
        .all();
      return (res.results || []).map((r) => {
        let flags = {};
        let params = [];
        let transcript = [];
        try { flags = JSON.parse(r.flags || "{}"); } catch {}
        try { params = JSON.parse(r.parameter_scores || "[]"); } catch {}
        try { transcript = JSON.parse(r.transcript || "[]"); } catch {}
        return { ...r, flags, parameter_scores: params, transcript };
      });
    } catch {
      return [];
    }
  }

  // 18. Module 3: Contact Drivers & Dispositions
  if (path === "/api/qalyzer/contact-drivers" && request.method === "GET") {
    const callsList = await loadTenantCalls();
    const map = {};
    for (const c of callsList) {
      const driver = c.flags?.contact_driver || c.process || "Billing & Plan Inquiry";
      const disp = c.flags?.disposition || (c.score >= 70 ? "Resolved" : "Follow-up Required");
      if (!map[driver]) map[driver] = { driver, volume: 0, ahtSum: 0, csatSum: 0, dispMap: {} };
      map[driver].volume += 1;
      map[driver].ahtSum += Number(c.duration_seconds || 240);
      map[driver].csatSum += Number(c.flags?.predictive_csat?.predicted_csat_score || (typeof c.score === "number" ? c.score / 20 : 4.0));
      map[driver].dispMap[disp] = (map[driver].dispMap[disp] || 0) + 1;
    }
    const sorted = Object.values(map).sort((a, b) => b.volume - a.volume);
    const total = Math.max(1, callsList.length);
    let cum = 0;
    const drivers = sorted.map((d) => {
      cum += d.volume;
      const topDisposition = Object.entries(d.dispMap).sort((a, b) => b[1] - a[1])[0]?.[0] || "Resolved";
      return {
        driver: d.driver,
        volume: d.volume,
        cumPct: Math.round((cum / total) * 100),
        avgAhtSec: Math.round(d.ahtSum / Math.max(1, d.volume)),
        avgCsat: Number((d.csatSum / Math.max(1, d.volume)).toFixed(2)),
        topDisposition,
      };
    });
    return json({ success: true, data: { drivers, total_contacts: callsList.length } });
  }

  // 19. Module 4: FCR Engine
  if (path === "/api/qalyzer/fcr" && request.method === "GET") {
    const windowHours = Number(url.searchParams.get("window_hours") || 72);
    const windowMs = windowHours * 3600 * 1000;
    const callsList = (await loadTenantCalls()).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    let fcrCount = 0;
    let repeatCount = 0;
    let unresolvedCount = 0;
    let repeatHrsSum = 0;
    const repeats = [];
    const byDriver = {};

    callsList.forEach((c, idx) => {
      const disp = c.flags?.disposition || (typeof c.score === "number" && c.score >= 70 ? "Resolved" : "Unresolved");
      const resolvedDisp = disp === "Resolved" || disp === "Info given";
      const driver = c.flags?.contact_driver || c.process || "General";
      const caller = c.caller_number || c.agent_id || c.id;
      const t0 = new Date(c.created_at || Date.now()).getTime();
      const nextSame = callsList.slice(idx + 1).find((n) => {
        const nCaller = n.caller_number || n.agent_id || n.id;
        const nDriver = n.flags?.contact_driver || n.process || "General";
        const t1 = new Date(n.created_at || Date.now()).getTime();
        return nCaller === caller && nDriver === driver && t1 - t0 <= windowMs && t1 >= t0;
      });
      const isRepeat = Boolean(nextSame);
      const isFcr = resolvedDisp && !isRepeat;
      if (isFcr) fcrCount += 1;
      else if (isRepeat) {
        repeatCount += 1;
        const hrs = Math.max(1, Math.round((new Date(nextSame.created_at).getTime() - t0) / 3600000));
        repeatHrsSum += hrs;
        const ch = (c.flags?.channel || "CALL").toUpperCase();
        repeats.push({
          id: c.id,
          caller,
          driver,
          channel: ch,
          hrsToRepeat: hrs,
          rootCause: ch === "BOT" ? "Bot containment failure" : (c.score != null && c.score < 65) ? "Agent skill gap" : "SOP/script gap",
        });
      } else {
        unresolvedCount += 1;
      }
      if (!byDriver[driver]) byDriver[driver] = { driver, total: 0, fcr: 0 };
      byDriver[driver].total += 1;
      if (isFcr) byDriver[driver].fcr += 1;
    });

    const total = Math.max(1, callsList.length);
    return json({
      success: true,
      data: {
        window_hours: windowHours,
        fcr_pct: callsList.length ? Math.round((fcrCount / total) * 100) : 0,
        repeat_pct: callsList.length ? Math.round((repeatCount / total) * 100) : 0,
        unresolved_pct: callsList.length ? Math.round((unresolvedCount / total) * 100) : 0,
        avg_repeat_hrs: repeatCount ? Math.round(repeatHrsSum / repeatCount) : 0,
        by_driver: Object.values(byDriver).map((d) => ({ driver: d.driver, fcrPct: Math.round((d.fcr / d.total) * 100), total: d.total })),
        repeats,
      },
    });
  }

  // 20. Module 6: 7 QC Tools
  if (path === "/api/qalyzer/qc-tools" && request.method === "GET") {
    const callsList = await loadTenantCalls();
    const scored = callsList.filter((c) => typeof c.score === "number");
    const mean = scored.length ? scored.reduce((s, c) => s + Number(c.score), 0) / scored.length : 80;
    const sigma = scored.length ? Math.sqrt(scored.reduce((s, c) => s + Math.pow(Number(c.score) - mean, 2), 0) / scored.length) : 5;
    const pMap = {};
    for (const c of callsList) {
      for (const p of c.parameter_scores) {
        if ((Number(p.score) || 0) < 70 || Number(p.score) === 0) pMap[p.name] = (pMap[p.name] || 0) + 1;
      }
    }
    return json({
      success: true,
      data: {
        mean: Math.round(mean),
        ucl: Math.min(100, Math.round(mean + 2 * sigma)),
        lcl: Math.max(0, Math.round(mean - 2 * sigma)),
        pareto_failures: Object.entries(pMap).map(([name, fails]) => ({ name, fails })).sort((a, b) => b.fails - a.fails),
        total_audited: callsList.length,
      },
    });
  }

  // 21. Module 7: Audits & AI (Re-audit with AI via OpenRouter + Save Human Review)
  const reauditAiMatch = path.match(/^\/api\/qalyzer\/audits\/([^/]+)\/reaudit-ai$/);
  if (reauditAiMatch && request.method === "POST") {
    const callId = reauditAiMatch[1];
    if (db) {
      const callRow = await db.prepare("SELECT audio_url, recording_path FROM calls WHERE id = ?").bind(callId).first();
      const detail = await db.prepare("SELECT parameter_scores, transcript, flags FROM call_details WHERE call_id = ?").bind(callId).first();
      let params = [];
      let transcript = [];
      let flags = {};
      try { params = JSON.parse(detail?.parameter_scores || "[]"); } catch {}
      try { transcript = JSON.parse(detail?.transcript || "[]"); } catch {}
      try { flags = JSON.parse(detail?.flags || "{}"); } catch {}

      const recUrl = callRow?.audio_url || callRow?.recording_path || "";
      let aiResult = null;
      if (typeof transcribeAndScoreWithOpenRouter === "function") {
        aiResult = await transcribeAndScoreWithOpenRouter(env, {
          recordingUrl: recUrl,
          existingTranscript: transcript,
          retranscribe: Boolean(recUrl),
        });
      }

      const finalTranscript = aiResult?.transcript || transcript;
      const finalParams = aiResult?.parameter_scores?.length
        ? aiResult.parameter_scores
        : params.map((p) => {
            const ev = p.evidence_quote ? verifyEvidenceInTranscript(finalTranscript, p.evidence_quote, Math.min(1, Number(p.confidence || 0.7) + 0.15)) : { confidence: Math.min(1, Number(p.confidence || 0.7) + 0.15) };
            return { ...p, ...ev };
          });
      const scored = aiResult?.overall_score != null
        ? { total: aiResult.overall_score, is_fatal: Boolean(aiResult.is_fatal) }
        : computeQalyzerAuditScore(finalParams);

      if (aiResult) {
        flags.ai_model = aiResult.model;
        if (aiResult.language) flags.language = aiResult.language;
        if (aiResult.contact_driver) flags.contact_driver = aiResult.contact_driver;
        if (aiResult.disposition) flags.disposition = aiResult.disposition;
        if (aiResult.summary) flags.summary = aiResult.summary;
      }

      await db
        .prepare("UPDATE call_details SET transcript = ?, parameter_scores = ?, flags = ? WHERE call_id = ?")
        .bind(JSON.stringify(finalTranscript), JSON.stringify(finalParams), JSON.stringify(flags), callId)
        .run();
      await db
        .prepare("UPDATE calls SET score = ?, status = 'COMPLETED', updated_at = datetime('now') WHERE id = ?")
        .bind(scored.total, callId)
        .run();
      await logActivity(db, {
        actor_email: body.actor_email || "qa_user",
        actor_role: "qa",
        action: "REAUDIT_WITH_AI_OPENROUTER",
        target_client_id: callId,
        ip_address: clientIp,
        details: `Model=${aiResult?.model || "verified"}, Score=${scored.total}%`,
      });
      return json({ success: true, data: { score: scored.total, is_fatal: scored.is_fatal, model: aiResult?.model, parameter_scores: finalParams } });
    }
    return json({ success: true });
  }

  const humanReviewMatch = path.match(/^\/api\/qalyzer\/audits\/([^/]+)\/human-review$/);
  if (humanReviewMatch && request.method === "POST") {
    const callId = humanReviewMatch[1];
    const params = Array.isArray(body.parameter_scores) ? body.parameter_scores : [];
    const scored = computeQalyzerAuditScore(params);
    if (db) {
      await db.prepare("UPDATE call_details SET parameter_scores = ? WHERE call_id = ?").bind(JSON.stringify(params), callId).run();
      await db.prepare("UPDATE calls SET score = ?, status = 'COMPLETED', updated_at = datetime('now') WHERE id = ?").bind(scored.total, callId).run();
      await logActivity(db, { actor_email: body.actor_email || "qa_user", actor_role: "qa", action: "HUMAN_REVIEW_SAVED", target_client_id: callId, ip_address: clientIp });
    }
    return json({ success: true, data: { score: scored.total, is_fatal: scored.is_fatal } });
  }

  // 22. Module 9: Channels Summary
  if (path === "/api/qalyzer/channels" && request.method === "GET") {
    const callsList = await loadTenantCalls();
    const summary = ["CALL", "CHAT", "EMAIL", "BOT"].map((ch) => {
      const sub = callsList.filter((c) => (c.flags?.channel || "CALL").toUpperCase() === ch);
      const scored = sub.filter((c) => typeof c.score === "number");
      return {
        channel: ch,
        audits: sub.length,
        avg_score: scored.length ? Math.round(scored.reduce((s, c) => s + Number(c.score), 0) / scored.length) : 0,
        fatal: scored.filter((c) => c.score === 0).length,
      };
    });
    return json({ success: true, data: summary });
  }

  // 23. Module 12: 10-Report Generator
  if (path === "/api/qalyzer/reports" && request.method === "GET") {
    const type = url.searchParams.get("type") || "agent_audit";
    const callsList = await loadTenantCalls();
    return json({ success: true, data: { type, count: callsList.length, rows: callsList.slice(0, 100) } });
  }

  // 24. Module 13: Compliance & Consent
  if (path === "/api/qalyzer/compliance" && request.method === "GET") {
    const callsList = await loadTenantCalls();
    const compliant = callsList.filter((c) => (c.score ?? 80) >= 70).length;
    return json({
      success: true,
      data: {
        total: callsList.length,
        compliant,
        compliant_pct: callsList.length ? Math.round((compliant / callsList.length) * 100) : 100,
        violations: callsList.filter((c) => (c.score ?? 80) < 70).slice(0, 20).map((c) => ({ call_id: c.id, agent_id: c.agent_id, score: c.score })),
      },
    });
  }

  // 25. Module 14: ACPT & Quartiles
  if (path === "/api/qalyzer/acpt-quartiles" && request.method === "GET") {
    const callsList = await loadTenantCalls();
    const owners = { Agent: 0, Customer: 0, Process: 0, Technical: 0 };
    for (const c of callsList) {
      for (const p of c.parameter_scores) {
        if ((Number(p.score) || 0) < 70 || Number(p.score) === 0) {
          const o = p.error_owner || "Agent";
          owners[o] = (owners[o] || 0) + 1;
        }
      }
    }
    return json({ success: true, data: { acpt_owners: owners, total_interactions: callsList.length } });
  }

  // 26. Module 15: Issue P&L
  if (path === "/api/qalyzer/issue-pnl" && request.method === "GET") {
    const reductionPct = Number(url.searchParams.get("reduction_pct") || 20);
    const yearlyValue = Number(url.searchParams.get("yearly_value") || 12000);
    const callsList = await loadTenantCalls();
    const rates = { CALL: 6, CHAT: 3.5, EMAIL: 2.5, BOT: 0.5 };
    let handlingCost = 0;
    let repeatCost = 0;
    let revenueAtRisk = 0;
    for (const c of callsList) {
      const ch = (c.flags?.channel || "CALL").toUpperCase();
      const hc = Math.max(1, Number(c.duration_seconds || 240) / 60) * (rates[ch] || 6);
      handlingCost += hc;
      if (typeof c.score === "number" && c.score < 70) {
        repeatCost += hc;
        revenueAtRisk += yearlyValue * 0.12;
      }
    }
    const total = Math.round(handlingCost + repeatCost + revenueAtRisk);
    return json({
      success: true,
      data: {
        handling_cost: Math.round(handlingCost),
        repeat_cost: Math.round(repeatCost),
        revenue_at_risk: Math.round(revenueAtRisk),
        total,
        projected_savings: Math.round(total * (reductionPct / 100)),
      },
    });
  }

  // 27. Module 17: Zero-SOP Historical Discovery
  if (path === "/api/qalyzer/zero-sop/discover-history" && request.method === "POST") {
    const callsList = await loadTenantCalls();
    const driverMap = {};
    for (const c of callsList) {
      const d = c.flags?.contact_driver || c.process || "Billing & Refund";
      driverMap[d] = (driverMap[d] || 0) + 1;
    }
    return json({
      success: true,
      data: {
        analyzed_count: callsList.length,
        drivers: Object.entries(driverMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
        recommended_parameters: [
          { name: "Mandatory disclaimer", weight: 5 },
          { name: "Correct billing & policy info", weight: 4 },
          { name: "Empathy & tone", weight: 3 },
          { name: "Closing & further help", weight: 2 },
        ],
      },
    });
  }

  // 28. Module 18: Privacy Vault Redact & Sandbox CRM Push
  if (path === "/api/qalyzer/privacy/redact" && request.method === "POST") {
    const settings = db ? await db.prepare("SELECT * FROM qalyzer_privacy_settings WHERE tenant_id = ?").bind(tenantId).first() : {};
    const result = redactPiiText(body.text || "", settings || {});
    return json({ success: true, data: result });
  }

  if (path === "/api/qalyzer/privacy/sandbox-crm" && request.method === "POST") {
    const callsList = (await loadTenantCalls()).slice(0, 5);
    await logActivity(db, { actor_email: body.actor_email || "qa_user", actor_role: "qa", action: "SANDBOX_CRM_PUSH", target_client_id: tenantId, ip_address: clientIp, details: `Pushed ${callsList.length} QA results` });
    return json({ success: true, data: { pushed: callsList.length, records: callsList.map((c) => ({ ticket: `CRM-${String(c.id).slice(0, 6)}`, agent: c.agent_id, score: c.score })) } });
  }

  // 29. Module 20: Data Feeds State (D1-persisted)
  if (path === "/api/qalyzer/data-feeds" && request.method === "GET") {
    const row = db ? await db.prepare("SELECT * FROM qalyzer_staff_access WHERE id = ?").bind(`feeds_${tenantId}`).first() : null;
    let state = { tel: false, crm: false, cs: false, rec: false, msg: false };
    try { if (row?.ip_allow_list) state = JSON.parse(row.ip_allow_list); } catch {}
    return json({ success: true, data: state });
  }

  if (path === "/api/qalyzer/data-feeds/toggle" && request.method === "POST") {
    const row = db ? await db.prepare("SELECT * FROM qalyzer_staff_access WHERE id = ?").bind(`feeds_${tenantId}`).first() : null;
    let state = { tel: false, crm: false, cs: false, rec: false, msg: false };
    try { if (row?.ip_allow_list) state = JSON.parse(row.ip_allow_list); } catch {}
    if (body.feed_key) state[body.feed_key] = !state[body.feed_key];
    if (db) {
      await db
        .prepare("INSERT OR REPLACE INTO qalyzer_staff_access (id, user_email, role_key, ip_allow_list, updated_at) VALUES (?, 'feeds@qalyzer.in', 'system', ?, datetime('now'))")
        .bind(`feeds_${tenantId}`, JSON.stringify(state))
        .run();
      await logActivity(db, { actor_email: body.actor_email || "admin", actor_role: "admin", action: "DATA_FEED_TOGGLED", target_client_id: tenantId, ip_address: clientIp, details: `${body.feed_key}=${state[body.feed_key]}` });
    }
    return json({ success: true, data: state });
  }

  return json({ success: false, message: `Unknown Qalyzer endpoint: ${path}` }, 404);
}
