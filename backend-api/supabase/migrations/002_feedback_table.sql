-- Saarthi CodePilot — Phase 5 Step 30: Feedback Loop Table
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  category TEXT NOT NULL CHECK (category IN ('bug', 'feature', 'accuracy', 'ux')),
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 3 AND char_length(message) <= 2000),
  platform TEXT NOT NULL DEFAULT 'web' CHECK (platform IN ('vscode', 'chrome', 'web')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON public.feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON public.feedback (user_id);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS feedback_self_read ON public.feedback;
CREATE POLICY feedback_self_read ON public.feedback
  FOR SELECT USING (auth.uid() = user_id);
