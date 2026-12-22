-- Saarthi CodePilot — Initial PostgreSQL / Supabase Schema (Phase 1, Step 2)
-- Tables: users, code_logs, crm_leads

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users table (Name, Email, Phone, Plan, Auth credentials)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1 AND char_length(name) <= 120),
  email TEXT NOT NULL UNIQUE CHECK (position('@' IN email) > 1),
  phone TEXT,
  password_hash TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users (lower(email));

-- 2. Code_Logs table (User_ID, Code_Snippet, Error_Type + AI telemetry)
CREATE TABLE IF NOT EXISTS public.code_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  client_fingerprint TEXT,
  language TEXT NOT NULL DEFAULT 'unknown',
  mode TEXT NOT NULL DEFAULT 'debug' CHECK (mode IN ('debug', 'optimize', 'diagnostics')),
  code_snippet TEXT NOT NULL,
  error_message TEXT,
  error_type TEXT NOT NULL DEFAULT 'LogicError',
  ai_provider TEXT NOT NULL CHECK (ai_provider IN ('groq', 'gemini')),
  fallback_used BOOLEAN NOT NULL DEFAULT FALSE,
  ai_response JSONB NOT NULL,
  latency_ms INTEGER NOT NULL CHECK (latency_ms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_code_logs_user_created ON public.code_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_code_logs_error_type ON public.code_logs (error_type);
CREATE INDEX IF NOT EXISTS idx_code_logs_created_at ON public.code_logs (created_at DESC);

-- 3. CRM_Leads table (Karya Saarthi CRM Sync Workflow — Steps 10 & 11)
CREATE TABLE IF NOT EXISTS public.crm_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Saarthi CodePilot',
  interest TEXT NOT NULL DEFAULT 'Tech/Development Services',
  crm_sync_status TEXT NOT NULL DEFAULT 'pending' CHECK (crm_sync_status IN ('pending', 'synced', 'failed')),
  crm_external_id TEXT,
  welcome_email_triggered BOOLEAN NOT NULL DEFAULT FALSE,
  welcome_email_message TEXT NOT NULL DEFAULT 'Welcome to CodePilot! Need help with a bigger project? Reply to this email to get a free consultation.',
  idempotency_key TEXT UNIQUE,
  request_hash TEXT,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_leads_email ON public.crm_leads (lower(email));
CREATE INDEX IF NOT EXISTS idx_crm_leads_status ON public.crm_leads (crm_sync_status);

-- Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_crm_leads_updated_at ON public.crm_leads;
CREATE TRIGGER trg_crm_leads_updated_at
  BEFORE UPDATE ON public.crm_leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row Level Security (backend uses service_role key; direct anon access restricted)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_self_read ON public.users;
CREATE POLICY users_self_read ON public.users
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS code_logs_self_read ON public.code_logs;
CREATE POLICY code_logs_self_read ON public.code_logs
  FOR SELECT USING (auth.uid() = user_id);
