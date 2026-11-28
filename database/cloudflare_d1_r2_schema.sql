-- ============================================================================
-- AuditAI Enterprise — Cloudflare D1 (SQLite) & R2 Storage Schema
-- Scope: Operational & Large Post-Login Data:
--        Call Recordings, AI Transcripts, Audit Scores, Contracts, Scripts,
--        SOP Documents, Reports, CSV Exports, Email Attachments & Payments
--
-- Cloudflare R2 Bucket Layout (r2://auditai-vault/):
--   - recordings/{tenant_id}/{call_id}.mp3|wav
--   - transcripts/{tenant_id}/{call_id}.json
--   - contracts/{tenant_id}/{contract_id}.pdf
--   - scripts/{tenant_id}/{script_id}.pdf|txt
--   - reports/{tenant_id}/{report_id}.pdf|json
--   - csv/{tenant_id}/{export_id}.csv
--   - attachments/{tenant_id}/{attachment_id}.csv|pdf
-- ============================================================================

-- 1. Agents & 24-48h Inactivity Governance
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  process_name TEXT DEFAULT 'Inbound QA',
  extension TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE | DISABLED
  quality_score REAL DEFAULT 0,
  last_active_at TEXT,
  auto_disabled_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Calls & Recording R2 References
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  agent_id TEXT,
  agent_name TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  channel TEXT NOT NULL DEFAULT 'VOICE', -- VOICE | CHAT | EMAIL
  recording_r2_key TEXT, -- e.g. recordings/{tenant_id}/{call_id}.mp3
  recording_url TEXT,
  duration_seconds INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'RECEIVED',
  score REAL,
  sentiment TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_calls_tenant_created ON calls(tenant_id, created_at DESC);

-- 3. AI Transcripts & Utterances
CREATE TABLE IF NOT EXISTS ai_transcripts (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  transcript_text TEXT,
  transcript_r2_key TEXT, -- e.g. transcripts/{tenant_id}/{call_id}.json
  language TEXT DEFAULT 'en',
  provider TEXT DEFAULT 'assemblyai',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

-- 4. Detailed Audit Scores & Parameter Breakdowns
CREATE TABLE IF NOT EXISTS audit_scores (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  overall_score REAL NOT NULL,
  parameter_breakdown_json TEXT NOT NULL,
  rca_summary TEXT,
  auditor_type TEXT NOT NULL DEFAULT 'AI', -- AI | HUMAN_REAUDIT
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
);

-- 5. Critical Compliance Flags & Revalidation Requests
CREATE TABLE IF NOT EXISTS call_flags (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  severity TEXT NOT NULL, -- CRITICAL | HIGH | MEDIUM | LOW
  flag_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN', -- OPEN | CONFIRMED | DISMISSED | ESCALATED
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Client Contracts & Legal Agreements (Metadata in D1, PDF in R2)
CREATE TABLE IF NOT EXISTS contracts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  company_name TEXT NOT NULL,
  title TEXT NOT NULL,
  r2_key TEXT NOT NULL, -- contracts/{tenant_id}/{contract_id}.pdf
  file_size_bytes INTEGER DEFAULT 0,
  signed_status TEXT NOT NULL DEFAULT 'ACTIVE',
  effective_date TEXT,
  expiry_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. Call Scripts & SOP Documents
CREATE TABLE IF NOT EXISTS scripts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  title TEXT NOT NULL,
  process_name TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  content_text TEXT,
  r2_key TEXT, -- scripts/{tenant_id}/{script_id}.pdf
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Generated Reports (Daily, Weekly, Monthly)
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  period TEXT NOT NULL, -- DAILY | WEEKLY | MONTHLY
  title TEXT NOT NULL,
  summary_json TEXT,
  pdf_r2_key TEXT, -- reports/{tenant_id}/{report_id}.pdf
  csv_r2_key TEXT, -- csv/{tenant_id}/{report_id}.csv
  status TEXT NOT NULL DEFAULT 'READY',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 9. CSV Exports & Email Attachments Vault
CREATE TABLE IF NOT EXISTS csv_exports (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  export_type TEXT NOT NULL, -- DAILY_REPORT | CALL_SCORES | USERS | PAYMENTS
  filename TEXT NOT NULL,
  r2_key TEXT NOT NULL, -- csv/{tenant_id}/{export_id}.csv or attachments/...
  row_count INTEGER DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS email_attachments (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  email_log_id TEXT,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'text/csv',
  r2_key TEXT NOT NULL, -- attachments/{tenant_id}/{attachment_id}.csv
  size_bytes INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10. Payment Orders, Transactions & GST Invoices (D1 Ledger + R2 PDF)
CREATE TABLE IF NOT EXISTS payment_transactions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  txnid TEXT NOT NULL,
  gateway TEXT NOT NULL, -- payu | razorpay | dynamic_qr
  amount_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL, -- SUCCESS | FAILED | REFUNDED
  bank_ref_num TEXT,
  invoice_number TEXT,
  invoice_r2_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
