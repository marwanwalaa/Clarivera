-- Clarivera Database Schema

-- User profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  learning_style TEXT NOT NULL DEFAULT 'mixed' CHECK (learning_style IN ('visual', 'reading', 'doing', 'mixed')),
  struggle_area TEXT NOT NULL DEFAULT 'focus' CHECK (struggle_area IN ('focus', 'understanding', 'memory', 'motivation')),
  onboarded BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sprint sessions
CREATE TABLE IF NOT EXISTS public.sprint_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  mood TEXT NOT NULL CHECK (mood IN ('energized', 'focused', 'tired', 'anxious', 'okay')),
  goal TEXT NOT NULL CHECK (goal IN ('understand', 'memorize', 'practice', 'review', 'start')),
  duration INTEGER NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  blocks JSONB NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'setup' CHECK (status IN ('setup', 'active', 'completed', 'abandoned')),
  current_block_index INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  review_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Block engagement signals for adaptive difficulty
CREATE TABLE IF NOT EXISTS public.block_engagements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sprint_sessions(id) ON DELETE CASCADE,
  block_id TEXT NOT NULL,
  interaction_count INTEGER NOT NULL DEFAULT 0,
  time_on_block INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spaced repetition concepts
CREATE TABLE IF NOT EXISTS public.spaced_repetition_concepts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.sprint_sessions(id) ON DELETE CASCADE,
  concept TEXT NOT NULL,
  subject TEXT NOT NULL,
  easiness_factor FLOAT NOT NULL DEFAULT 2.5,
  interval INTEGER NOT NULL DEFAULT 1,
  repetitions INTEGER NOT NULL DEFAULT 0,
  review_by DATE NOT NULL DEFAULT CURRENT_DATE + INTERVAL '1 day',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprint_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.block_engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spaced_repetition_concepts ENABLE ROW LEVEL SECURITY;

-- Policies: users can only access their own data
CREATE POLICY "Users can manage own profile" ON public.user_profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can manage own sessions" ON public.sprint_sessions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own engagements" ON public.block_engagements
  FOR ALL USING (
    auth.uid() = (SELECT user_id FROM public.sprint_sessions WHERE id = session_id)
  );

CREATE POLICY "Users can manage own concepts" ON public.spaced_repetition_concepts
  FOR ALL USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_sprint_sessions_updated_at
  BEFORE UPDATE ON public.sprint_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
