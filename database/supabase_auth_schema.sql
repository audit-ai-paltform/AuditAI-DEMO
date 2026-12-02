-- ============================================================================
-- AuditAI Enterprise — Supabase PostgreSQL Schema
-- Scope: Authentication, Users, Companies/Logos, Login Logs, 2FA, Role Matrix,
--        Email Config/Audit Logs, Gateway Configs & Inbound Enquiries
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Companies / Client Organizations (Branding, Logo, Login Count & Per-Company Modules)
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL UNIQUE,
  logo_url TEXT DEFAULT '',
  enabled_modules JSONB NOT NULL DEFAULT '["dashboard","scores","reports","agents","sop_parameters"]'::jsonb,
  two_factor_required BOOLEAN NOT NULL DEFAULT FALSE,
  subscription_tier TEXT DEFAULT 'Growth Professional',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  login_count INTEGER NOT NULL DEFAULT 0,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Users & Authentication Identities (with Login Count, Password Change Tracking & 2FA)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  current_password_hash TEXT,
  upcoming_password_hash TEXT,
  password_change_count INTEGER NOT NULL DEFAULT 0,
  last_password_changed_at TIMESTAMPTZ,
  full_name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'client',
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  company_name TEXT DEFAULT 'AuditAI Global Operations',
  tenant_id UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  login_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  login_count INTEGER NOT NULL DEFAULT 0,
  two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  two_factor_provider TEXT NOT NULL DEFAULT 'both', -- 'google' | 'microsoft' | 'both'
  two_factor_secret TEXT,
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  last_login_ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_company ON public.users(company_id);

-- 2.5 Password Change History & Upcoming Password Audit
CREATE TABLE IF NOT EXISTS public.password_change_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  company_name TEXT,
  change_number INTEGER NOT NULL DEFAULT 1,
  changed_by TEXT NOT NULL DEFAULT 'SELF',
  is_upcoming_scheduled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Login Audit Logs (Success, Failure, 2FA Verification, IP & User Agent)
CREATE TABLE IF NOT EXISTS public.login_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT,
  ip_address TEXT,
  user_agent TEXT,
  event_type TEXT NOT NULL DEFAULT 'LOGIN_SUCCESS', -- LOGIN_SUCCESS | LOGIN_FAILED | 2FA_VERIFIED | LOGOUT
  two_factor_used BOOLEAN NOT NULL DEFAULT FALSE,
  failure_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_logs_user ON public.login_logs(user_id, created_at DESC);

-- 4. Active User Session & Heartbeat Tracking
CREATE TABLE IF NOT EXISTS public.user_sessions_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT,
  status TEXT NOT NULL DEFAULT 'ONLINE', -- ONLINE | AWAY | LOGGED_OUT
  ip_address TEXT,
  last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_active_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Role-Based Dashboard Feature Visibility Matrix
CREATE TABLE IF NOT EXISTS public.role_feature_matrix (
  role TEXT PRIMARY KEY,
  enabled_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Admin Login Security Controls
CREATE TABLE IF NOT EXISTS public.admin_login_controls (
  id TEXT PRIMARY KEY DEFAULT 'global',
  require_admin_approval BOOLEAN NOT NULL DEFAULT FALSE,
  max_login_attempts INTEGER NOT NULL DEFAULT 5,
  lockout_minutes INTEGER NOT NULL DEFAULT 15,
  session_timeout_hours INTEGER NOT NULL DEFAULT 24,
  allow_client_self_registration BOOLEAN NOT NULL DEFAULT TRUE,
  enforce_password_complexity BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Email Automation Configuration & Audit Logs
CREATE TABLE IF NOT EXISTS public.email_configurations (
  id TEXT PRIMARY KEY DEFAULT 'default',
  provider TEXT NOT NULL DEFAULT 'resend', -- 'resend' | 'brevo'
  selected_domain TEXT NOT NULL DEFAULT 'auditai.io',
  from_name TEXT NOT NULL DEFAULT 'AuditAI Enterprise',
  logo_url TEXT DEFAULT '',
  signature_html TEXT DEFAULT '',
  daily_report_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  templates JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.email_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient TEXT NOT NULL,
  cc TEXT,
  bcc TEXT,
  subject TEXT NOT NULL,
  template_type TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SENT', -- SENT | FAILED | QUEUED
  has_csv_attachment BOOLEAN NOT NULL DEFAULT FALSE,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Payment Gateway & Dynamic QR Configuration
CREATE TABLE IF NOT EXISTS public.payment_gateway_configs (
  gateway TEXT PRIMARY KEY, -- 'payu' | 'razorpay' | 'dynamic_qr'
  key_id TEXT,
  is_test_mode BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  upi_id TEXT,
  merchant_name TEXT,
  auto_fallback_when_busy BOOLEAN NOT NULL DEFAULT TRUE,
  custom_amount_inr NUMERIC(12, 2),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Public Consultation Enquiries & Leads
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  company_name TEXT DEFAULT '',
  selected_plan TEXT DEFAULT 'Growth Professional',
  team_size TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'NEW', -- NEW | APPROVED | CONTACTED | ARCHIVED
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
