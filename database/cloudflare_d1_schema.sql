-- ====================================================================
-- AUDITAI QALYZER v2.0 — COMPLETE CLOUDFLARE D1 (SQLITE) EDGE SCHEMA
-- Single-File Master Setup Script for Cloudflare D1 + R2 Vault Metadata
--
-- Instructions:
--   npx wrangler d1 execute auditai-d1-prod --remote --file=database/cloudflare_d1_schema.sql
-- ====================================================================

-- 1. Tenants / Clients
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  legal_name TEXT,
  gstin TEXT,
  billing_email TEXT,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO clients (id, name, legal_name, billing_email, status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Acme BPO & Telephony Enterprise',
  'Acme Telephony Solutions India Pvt Ltd',
  'billing@acmetelephony.in',
  'ACTIVE'
);

-- 2. Calls & Audio Recordings Index (links directly to Cloudflare R2 keys)
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  agent_id TEXT,
  agent_name TEXT,
  direction TEXT DEFAULT 'inbound',
  duration TEXT DEFAULT '00:00',
  duration_seconds INTEGER DEFAULT 0,
  caller_number TEXT,
  audio_url TEXT,
  r2_audio_key TEXT,
  recording_path TEXT,
  transcript TEXT DEFAULT '[]', -- JSON array of dialogue turns
  sentiment TEXT DEFAULT 'Neutral',
  score INTEGER CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
  status TEXT NOT NULL DEFAULT 'RECEIVED',
  flags TEXT DEFAULT '{}',      -- JSON object
  parameter_scores TEXT DEFAULT '[]', -- JSON array
  processing_metadata TEXT DEFAULT '{}',
  sop_version_id TEXT,
  correlation_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_d1_calls_client_created ON calls(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_d1_calls_agent ON calls(agent_id);
CREATE INDEX IF NOT EXISTS idx_d1_calls_status ON calls(status);

-- 3. Cloudflare R2 Audio & File Storage Metadata Ledger
CREATE TABLE IF NOT EXISTS r2_storage_objects (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT,
  bucket_name TEXT NOT NULL DEFAULT 'auditai-recordings-storage',
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL DEFAULT 'audio/mpeg',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  etag TEXT,
  public_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id) REFERENCES clients(id) ON DELETE CASCADE,
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_d1_r2_call ON r2_storage_objects(call_id);
CREATE INDEX IF NOT EXISTS idx_d1_r2_tenant ON r2_storage_objects(tenant_id);

-- 4. Call Evaluations & Parameter Scores
CREATE TABLE IF NOT EXISTS call_evaluations (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  parameter_id TEXT,
  parameter_name TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  weight INTEGER NOT NULL DEFAULT 10,
  defect INTEGER NOT NULL DEFAULT 0,
  explanation TEXT,
  root_cause TEXT,
  ai_confidence REAL DEFAULT 1.0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS call_evaluation_runs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT NOT NULL,
  run_number INTEGER NOT NULL DEFAULT 1,
  sop_version_id TEXT,
  overall_score INTEGER,
  parameter_scores TEXT DEFAULT '[]',
  ai_provider TEXT,
  ai_model TEXT,
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  triggered_by TEXT,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

-- 5. Compliance & Risk Flags + Notifications
CREATE TABLE IF NOT EXISTS call_flags (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT NOT NULL,
  agent_id TEXT,
  flag_type TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'OTHER',
  severity TEXT NOT NULL DEFAULT 'MEDIUM',
  status TEXT NOT NULL DEFAULT 'OPEN',
  confidence REAL NOT NULL DEFAULT 0.9,
  confidence_level TEXT NOT NULL DEFAULT 'HIGH',
  title TEXT NOT NULL,
  description TEXT,
  customer_statement TEXT,
  agent_statement TEXT,
  expected_information TEXT,
  actual_information TEXT,
  evidence TEXT,
  recommended_action TEXT,
  requires_manager_attention INTEGER NOT NULL DEFAULT 0,
  dedup_key TEXT,
  resolved_by TEXT,
  resolved_at TEXT,
  resolution_notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_d1_flags_call ON call_flags(call_id);
CREATE INDEX IF NOT EXISTS idx_d1_flags_status ON call_flags(tenant_id, status);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT,
  flag_id TEXT,
  type TEXT NOT NULL DEFAULT 'CRITICAL_FLAG',
  severity TEXT NOT NULL DEFAULT 'HIGH',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Agents, Parameters, Scripts & SOP Versions
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  process TEXT NOT NULL DEFAULT 'Inbound Support',
  email TEXT,
  tenure_minutes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active',
  quality_score REAL DEFAULT 85.0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS parameters (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Compliance',
  weight INTEGER NOT NULL DEFAULT 10,
  enabled INTEGER NOT NULL DEFAULT 1,
  criteria TEXT,
  ai_suggested INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS scripts (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  process TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  title TEXT NOT NULL,
  sections TEXT NOT NULL DEFAULT '[]',
  version INTEGER NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sop_versions (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  process TEXT NOT NULL DEFAULT 'General',
  language TEXT NOT NULL DEFAULT 'English',
  version_number INTEGER NOT NULL,
  sections TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. Daily Reports & Processing Events
CREATE TABLE IF NOT EXISTS daily_reports (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  business_date TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  summary TEXT NOT NULL DEFAULT '{}',
  pdf_r2_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS call_processing_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  detail TEXT NOT NULL DEFAULT '{}',
  correlation_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Plans, Subscriptions & Payments (PayU & Razorpay)
CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  price_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  interval TEXT NOT NULL DEFAULT 'MONTH',
  call_limit INTEGER NOT NULL DEFAULT 5000,
  overage_paise INTEGER DEFAULT 0,
  features TEXT NOT NULL DEFAULT '[]',
  is_public INTEGER NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO plans (id, code, name, price_paise, currency, interval, call_limit, overage_paise, features, is_public, active)
VALUES
  ('plan_starter', 'starter', 'Starter Pilot', 499900, 'INR', 'MONTH', 2500, 150, '["100% Automated QA Scoring", "Knowlarity Webhook Ingestion", "Standard SOP Rules Engine", "Daily Digest PDF Reports"]', 1, 1),
  ('plan_growth', 'growth', 'Growth Professional', 999900, 'INR', 'MONTH', 10000, 120, '["Includes everything in Starter", "Multilingual Speech AI", "Predictive Deal Conversion Scoring", "Zero-Tolerance Auto-Fail Flags"]', 1, 1),
  ('plan_enterprise', 'enterprise', 'Enterprise Ultra', 2499900, 'INR', 'MONTH', 50000, 90, '["Includes everything in Growth", "Unlimited Custom SOP Rulesets", "Dedicated Audio Vault", "99.99% Cloudflare Edge SLA"]', 1, 1);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  current_period_start TEXT NOT NULL DEFAULT (datetime('now')),
  current_period_end TEXT NOT NULL DEFAULT (datetime('now', '+30 days')),
  gateway TEXT DEFAULT 'payu',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  txnid TEXT NOT NULL UNIQUE,
  gateway TEXT NOT NULL DEFAULT 'payu',
  gateway_payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'SUCCESS',
  amount_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  bank_ref_num TEXT,
  verified_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 9. Email Automation Logs, Team Members, CMS & Enquiries
CREATE TABLE IF NOT EXISTS email_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT,
  recipient TEXT NOT NULL,
  cc TEXT,
  bcc TEXT,
  from_email TEXT,
  subject TEXT NOT NULL,
  template_type TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SENT',
  provider_message_id TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  linkedin_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS home_cms (
  id TEXT PRIMARY KEY DEFAULT 'default_home_cms',
  content TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company_name TEXT,
  team_size TEXT,
  selected_plan TEXT,
  message TEXT,
  preferred_schedule TEXT,
  status TEXT NOT NULL DEFAULT 'NEW',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 11. Client CRM Connections for Audio Ingestion & Transcription
CREATE TABLE IF NOT EXISTS crm_connections (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  label TEXT NOT NULL,
  api_base_url TEXT NOT NULL,
  api_key TEXT,
  account_id TEXT,
  webhook_secret TEXT,
  status TEXT NOT NULL DEFAULT 'CONNECTED',
  last_sync_at TEXT,
  last_sync_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_d1_crm_tenant ON crm_connections(tenant_id);

-- 12. Omnichannel Chat & Email Audits (AI & Manual)
CREATE TABLE IF NOT EXISTS omnichannel_audits (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  channel TEXT NOT NULL, -- 'CHAT' | 'EMAIL'
  audit_mode TEXT NOT NULL, -- 'AI' | 'MANUAL'
  agent_name TEXT,
  customer_ref TEXT,
  subject TEXT,
  content TEXT NOT NULL,
  overall_score INTEGER,
  parameter_scores TEXT DEFAULT '[]',
  summary TEXT,
  better_rewrite TEXT,
  detected_problems TEXT DEFAULT '[]',
  problem_triggered INTEGER DEFAULT 0,
  auditor_name TEXT,
  outcome TEXT DEFAULT 'COMPLETED',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_d1_omni_tenant ON omnichannel_audits(tenant_id, channel, created_at DESC);


-- ====================================================================
-- QALYZER v2.0 — FULL SPECIFICATION TABLES (SECTIONS 2–10)
-- ====================================================================

-- 13. DB-Backed Roles, Permissions, Staff Access & Security Settings
CREATE TABLE IF NOT EXISTS qalyzer_role_permissions (
  role_key TEXT PRIMARY KEY,
  role_label TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'own_client', -- 'all_clients' | 'assigned_clients' | 'own_team' | 'own_client'
  permissions TEXT NOT NULL DEFAULT '{}', -- JSON map of permission booleans
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_staff_access (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  user_name TEXT,
  role_key TEXT NOT NULL,
  client_scope TEXT NOT NULL DEFAULT 'ALL', -- 'ALL' or JSON array of client IDs
  team_name TEXT,
  two_factor_enabled INTEGER DEFAULT 0,
  ip_allow_list TEXT DEFAULT '',
  session_timeout_minutes INTEGER DEFAULT 120,
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 14. Versioned Scorecards
CREATE TABLE IF NOT EXISTS qalyzer_scorecards (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'CALL', -- 'CALL' | 'CHAT' | 'EMAIL' | 'BOT'
  language TEXT NOT NULL DEFAULT 'English',
  campaign TEXT DEFAULT 'All',
  current_version INTEGER NOT NULL DEFAULT 1,
  parameters TEXT NOT NULL DEFAULT '[]', -- JSON array of {id, name, type:'yes_no'|'scale', max, weight, severity:'normal'|'critical'|'fatal', instruction}
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_scorecard_versions (
  id TEXT PRIMARY KEY,
  scorecard_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  parameters TEXT NOT NULL DEFAULT '[]',
  apply_scope TEXT DEFAULT 'new_only', -- 'new_only' | 'all_past'
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 15. Human Re-Audits & AI Learning Loop Rules
CREATE TABLE IF NOT EXISTS qalyzer_human_reaudits (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  audit_id TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'CALL',
  contact_driver TEXT,
  language TEXT DEFAULT 'English',
  parameter_name TEXT NOT NULL,
  ai_score REAL,
  human_score REAL,
  human_feedback TEXT,
  auditor_name TEXT,
  self_corrected_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_learning_rules (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  parameter_name TEXT NOT NULL,
  contact_driver TEXT,
  channel TEXT DEFAULT 'CALL',
  language TEXT DEFAULT 'English',
  ai_score_pattern REAL,
  target_score REAL,
  worked_example TEXT NOT NULL,
  created_by TEXT,
  active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 16. Corrective Actions (RCA), Calibration Sessions & Coaching Plans
CREATE TABLE IF NOT EXISTS qalyzer_corrective_actions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  root_cause TEXT NOT NULL, -- 'Agent skill gap' | 'SOP/script gap' | 'Product or billing defect' | 'Bot containment failure'
  parameter_name TEXT,
  owner_name TEXT,
  action_summary TEXT NOT NULL,
  what_was_said TEXT,
  what_could_be_better TEXT,
  status TEXT NOT NULL DEFAULT 'Open', -- 'Open' | 'In progress' | 'Done' | 'Verified'
  auto_triggered INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_calibration_sessions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT NOT NULL,
  master_score REAL,
  ai_score REAL,
  rater_scores TEXT NOT NULL DEFAULT '[]', -- JSON array of {rater, score, parameters}
  agreement_pct REAL DEFAULT 0,
  spread REAL DEFAULT 0,
  flagged_spread INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_coaching_plans (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  agent_id TEXT,
  agent_name TEXT NOT NULL,
  team_name TEXT,
  quartile TEXT DEFAULT 'MQ', -- 'TQ' | 'MQ' | 'BQ'
  areas_of_improvement TEXT DEFAULT '[]',
  action_plan TEXT NOT NULL,
  lms_course_assigned TEXT,
  status TEXT NOT NULL DEFAULT 'Open', -- 'Open' | 'In progress' | 'Completed'
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 17. Live Whisper Logs, Privacy Vault & AI Setup Checklist
CREATE TABLE IF NOT EXISTS qalyzer_whisper_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  call_id TEXT,
  agent_name TEXT,
  trigger_type TEXT NOT NULL, -- 'churn_threat' | 'competitor_named' | 'mandatory_missed' | 'sentiment_drop' | 'escalation_risk'
  nudge_text TEXT NOT NULL,
  latency_ms INTEGER DEFAULT 280,
  barge_in_sent INTEGER DEFAULT 0,
  acted_on INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_privacy_settings (
  tenant_id TEXT PRIMARY KEY,
  mask_card INTEGER DEFAULT 1,
  mask_aadhaar INTEGER DEFAULT 1,
  mask_pan INTEGER DEFAULT 1,
  mask_otp INTEGER DEFAULT 1,
  mask_phone INTEGER DEFAULT 1,
  mask_ssn INTEGER DEFAULT 1,
  mute_audio_pii INTEGER DEFAULT 1,
  retention_days INTEGER DEFAULT 90, -- 30 | 90 | 180 | 365
  zero_retention_mode INTEGER DEFAULT 0,
  sandbox_crm_mode INTEGER DEFAULT 0,
  lms_auto_trigger INTEGER DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_ai_setup (
  tenant_id TEXT PRIMARY KEY,
  checklist TEXT NOT NULL DEFAULT '{}', -- JSON map of 12 required items
  scoring_mode TEXT NOT NULL DEFAULT 'ai_flagged', -- 'ai_flagged' | 'ai_plus_10_random' | 'manual_only'
  calibration_count INTEGER DEFAULT 0,
  calibration_agreement_pct REAL DEFAULT 0,
  go_live_enabled INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 18. Platform Owner: Plans, Activity Log, Suggestions, Trust Centre & Internal Sales CRM
CREATE TABLE IF NOT EXISTS qalyzer_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  plan_fee REAL NOT NULL DEFAULT 0,
  included_minutes INTEGER NOT NULL DEFAULT 0,
  extra_minute_price REAL NOT NULL DEFAULT 0,
  included_seats INTEGER NOT NULL DEFAULT 0,
  extra_seat_price REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_activity_logs (
  id TEXT PRIMARY KEY,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_client_id TEXT,
  ip_address TEXT,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_suggestions (
  id TEXT PRIMARY KEY,
  client_id TEXT,
  submitted_by TEXT,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Feature',
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New', -- 'New' | 'Reviewing' | 'Planned' | 'Shipped'
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_trust_items (
  id TEXT PRIMARY KEY,
  framework TEXT NOT NULL, -- 'SOC 2 Type II' | 'ISO 27001' | 'DPDP Act 2023' | 'GDPR'
  status TEXT NOT NULL DEFAULT 'In progress', -- 'Not started' | 'In progress' | 'Certified'
  auditor_report_issued INTEGER DEFAULT 0,
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_crm_leads (
  id TEXT PRIMARY KEY,
  company TEXT NOT NULL,
  industry TEXT,
  website TEXT,
  location TEXT,
  contact_name TEXT,
  designation TEXT,
  business_email TEXT,
  phone TEXT,
  linkedin TEXT,
  agents_count INTEGER DEFAULT 0,
  monthly_call_volume INTEGER DEFAULT 0,
  current_qa_process TEXT DEFAULT 'manual', -- 'manual' | 'automated' | 'hybrid'
  current_dialer TEXT,
  main_pain_point TEXT,
  lead_source TEXT,
  stage TEXT NOT NULL DEFAULT 'Lead generation',
  win_probability INTEGER DEFAULT 3,
  qualification TEXT DEFAULT 'Unqualified',
  response_status TEXT DEFAULT 'Pending',
  outreach_count INTEGER DEFAULT 0,
  next_followup_at TEXT,
  next_followup_note TEXT,
  value_per_month REAL DEFAULT 0,
  assigned_owner TEXT,
  qa_hiring_signal INTEGER DEFAULT 0,
  renewal_date TEXT,
  lost_reason TEXT,
  contract_checklist TEXT DEFAULT '{}', -- {nda, msa, dpa, order_form}
  pilot_checklist TEXT DEFAULT '{}',    -- {agreement_85, team_trained, benefit_shown, report_shared}
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS qalyzer_crm_automation_rules (
  id TEXT PRIMARY KEY,
  rule_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  trigger_event TEXT NOT NULL,
  action_description TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
