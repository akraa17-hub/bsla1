-- ============================================================================
-- BOUSALAH | بوصلة — Decision Intelligence & Cognitive Development Platform
-- Complete PostgreSQL / Supabase Database Schema with Row Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role_title TEXT DEFAULT 'ممارس في صناعة القرار',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  preferred_worlds TEXT[] DEFAULT '{}',
  preferred_difficulty SMALLINT DEFAULT 2 CHECK (preferred_difficulty BETWEEN 1 AND 5),
  session_minutes SMALLINT DEFAULT 10,
  goals TEXT[] DEFAULT '{}',
  xp INTEGER DEFAULT 0 CHECK (xp >= 0),
  level SMALLINT DEFAULT 1 CHECK (level >= 1),
  level_title TEXT DEFAULT 'الملاحظ',
  streak_days INTEGER DEFAULT 1,
  last_active_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. WORLDS
CREATE TABLE IF NOT EXISTS public.worlds (
  id TEXT PRIMARY KEY,
  number_code TEXT NOT NULL,
  title TEXT NOT NULL,
  english_title TEXT NOT NULL,
  description TEXT NOT NULL,
  philosophical_question TEXT NOT NULL,
  topics TEXT[] DEFAULT '{}',
  primary_skills TEXT[] DEFAULT '{}',
  required_level_to_unlock SMALLINT DEFAULT 1,
  accent_color TEXT DEFAULT '#C29A50',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SCENARIOS
CREATE TABLE IF NOT EXISTS public.scenarios (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL REFERENCES public.worlds(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  difficulty SMALLINT NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  estimated_minutes SMALLINT NOT NULL,
  decision_type TEXT NOT NULL,
  target_skills TEXT[] NOT NULL,
  pattern_breaker_for TEXT,
  is_time_limited BOOLEAN DEFAULT FALSE,
  time_limit_seconds INTEGER,
  initial_situation TEXT NOT NULL,
  known_facts JSONB DEFAULT '[]'::jsonb,
  missing_information JSONB DEFAULT '[]'::jsonb,
  hidden_assumptions JSONB DEFAULT '[]'::jsonb,
  stakeholders JSONB DEFAULT '[]'::jsonb,
  conflicting_goals JSONB DEFAULT '[]'::jsonb,
  start_node_id TEXT NOT NULL,
  core_lesson TEXT NOT NULL,
  practical_exercise JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SCENARIO_NODES
CREATE TABLE IF NOT EXISTS public.scenario_nodes (
  id TEXT NOT NULL,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  node_type TEXT NOT NULL CHECK (node_type IN ('START','INFORMATION','DECISION','QUESTION','CONSEQUENCE','CHALLENGE','REFLECTION','ENDING','REVIEW')),
  stage_title TEXT NOT NULL,
  narrative TEXT NOT NULL,
  prompt_question TEXT,
  allow_justification BOOLEAN DEFAULT FALSE,
  additional_info_json JSONB,
  next_node_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (scenario_id, id)
);

-- 5. SCENARIO_OPTIONS
CREATE TABLE IF NOT EXISTS public.scenario_options (
  id TEXT PRIMARY KEY,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  label TEXT NOT NULL,
  philosophy TEXT NOT NULL,
  next_node_id TEXT NOT NULL,
  conditional_transitions JSONB DEFAULT '[]'::jsonb,
  decision_quality_score SMALLINT NOT NULL CHECK (decision_quality_score BETWEEN 0 AND 100),
  outcome_quality_score SMALLINT NOT NULL CHECK (outcome_quality_score BETWEEN 0 AND 100),
  skill_impacts JSONB NOT NULL,
  immediate_feedback JSONB NOT NULL,
  unexamined_assumption TEXT,
  unanticipated_consequence TEXT,
  pattern_signal TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SCENARIO_ENDINGS
CREATE TABLE IF NOT EXISTS public.scenario_endings (
  id TEXT PRIMARY KEY,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  outcome_type TEXT NOT NULL,
  decision_quality SMALLINT NOT NULL CHECK (decision_quality BETWEEN 0 AND 100),
  outcome_quality SMALLINT NOT NULL CHECK (outcome_quality BETWEEN 0 AND 100),
  decision_vs_outcome_explanation TEXT NOT NULL,
  long_term_impact TEXT NOT NULL,
  stakeholder_reactions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SCENARIO_SCORING_RULES
CREATE TABLE IF NOT EXISTS public.scenario_scoring_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  skill_weights JSONB NOT NULL DEFAULT '{"logical_analysis":0.20,"critical_thinking":0.20,"alternative_generation":0.15,"consequence_foresight":0.20,"stakeholder_empathy":0.15,"cognitive_flexibility":0.10}'::jsonb,
  alternative_path_suggestion JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. SCENARIO_SESSIONS
CREATE TABLE IF NOT EXISTS public.scenario_sessions (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  world_id TEXT NOT NULL REFERENCES public.worlds(id),
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed')),
  current_node_id TEXT NOT NULL,
  visited_node_ids TEXT[] DEFAULT '{}',
  acquired_info_ids TEXT[] DEFAULT '{}',
  attempt_number INTEGER DEFAULT 1,
  ending_id TEXT,
  final_decision_quality SMALLINT,
  final_outcome_quality SMALLINT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. DECISION_HISTORY
CREATE TABLE IF NOT EXISTS public.decision_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id TEXT NOT NULL REFERENCES public.scenario_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  option_id TEXT NOT NULL,
  requested_additional_info BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. DECISION_JUSTIFICATIONS
CREATE TABLE IF NOT EXISTS public.decision_justifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  decision_history_id UUID NOT NULL REFERENCES public.decision_history(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  justification_text TEXT NOT NULL,
  detected_signals TEXT[] DEFAULT '{}',
  bonus_points SMALLINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. DECISION_SCORES
CREATE TABLE IF NOT EXISTS public.decision_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  decision_history_id UUID NOT NULL REFERENCES public.decision_history(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  decision_quality SMALLINT NOT NULL CHECK (decision_quality BETWEEN 0 AND 100),
  outcome_quality SMALLINT NOT NULL CHECK (outcome_quality BETWEEN 0 AND 100),
  skill_scores JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. SKILL_SCORES
CREATE TABLE IF NOT EXISTS public.skill_scores (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  logical_analysis SMALLINT DEFAULT 65,
  critical_thinking SMALLINT DEFAULT 65,
  alternative_generation SMALLINT DEFAULT 65,
  consequence_foresight SMALLINT DEFAULT 65,
  stakeholder_empathy SMALLINT DEFAULT 65,
  cognitive_flexibility SMALLINT DEFAULT 65,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. SKILL_HISTORY
CREATE TABLE IF NOT EXISTS public.skill_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES public.scenario_sessions(id) ON DELETE CASCADE,
  scenario_id TEXT NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  decision_quality SMALLINT NOT NULL,
  outcome_quality SMALLINT NOT NULL,
  skills_snapshot JSONB NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('badge', 'milestone', 'challenge')),
  xp_reward INTEGER NOT NULL DEFAULT 50,
  condition_description TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. USER_ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.user_achievements (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, achievement_id)
);

-- 16. ACADEMY_LESSONS
CREATE TABLE IF NOT EXISTS public.academy_lessons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  english_term TEXT NOT NULL,
  category TEXT NOT NULL,
  read_seconds SMALLINT DEFAULT 45,
  simple_definition TEXT NOT NULL,
  short_explanation TEXT NOT NULL,
  real_life_example TEXT NOT NULL,
  scenario_application JSONB NOT NULL,
  mini_exercise JSONB NOT NULL,
  check_question JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. THINKING_EXERCISES
CREATE TABLE IF NOT EXISTS public.thinking_exercises (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  category_label TEXT NOT NULL,
  title TEXT NOT NULL,
  duration_minutes SMALLINT DEFAULT 2,
  difficulty SMALLINT DEFAULT 2,
  target_skill TEXT NOT NULL,
  context TEXT NOT NULL,
  statement_or_claim TEXT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  deep_takeaway TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. USER_PROGRESS
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  completed_scenario_ids TEXT[] DEFAULT '{}',
  completed_lesson_ids TEXT[] DEFAULT '{}',
  completed_exercise_ids TEXT[] DEFAULT '{}',
  pattern_counts JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenario_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decision_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decision_justifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decision_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only view and edit their own profile"
  ON public.profiles FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can only access their own sessions"
  ON public.scenario_sessions FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own decision history"
  ON public.decision_history FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own justifications"
  ON public.decision_justifications FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own decision scores"
  ON public.decision_scores FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own skill scores"
  ON public.skill_scores FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own skill history"
  ON public.skill_history FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own achievements"
  ON public.user_achievements FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own progress"
  ON public.user_progress FOR ALL USING (auth.uid() = user_id);
