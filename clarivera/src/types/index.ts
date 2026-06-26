export type LearningStyle = 'visual' | 'reading' | 'doing' | 'mixed';
export type StruggleArea = 'focus' | 'understanding' | 'memory' | 'motivation';
export type Mood = 'energized' | 'focused' | 'tired' | 'anxious' | 'okay';
export type SessionGoal = 'understand' | 'memorize' | 'practice' | 'review' | 'start';
export type BlockType = 'deep_focus' | 'active_recall' | 'break' | 'review' | 'easy_win';

export interface UserProfile {
  id: string;
  name: string;
  subject: string;
  learning_style: LearningStyle;
  struggle_area: StruggleArea;
  onboarded: boolean;
  created_at: string;
}

export interface SprintBlock {
  id: string;
  title: string;
  type: BlockType;
  duration: number; // minutes
  description: string;
  aiPrompts: string[];
  reasoning: string;
  cognitiveLoad: number; // 0-10
}

export interface SprintSession {
  id: string;
  user_id: string;
  subject: string;
  mood: Mood;
  goal: SessionGoal;
  duration: number;
  notes: string;
  blocks: SprintBlock[];
  status: 'setup' | 'active' | 'completed' | 'abandoned';
  current_block_index: number;
  started_at: string | null;
  completed_at: string | null;
  review_data?: SprintReviewData | null;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface BlockEngagement {
  session_id: string;
  block_id: string;
  interaction_count: number;
  time_on_block: number; // seconds
}

export interface SprintReviewData {
  summary: string;
  keyConcepts: string[];
  memoryAnchors: string[];
  followUpSuggestions: string[];
  moodDelta: string;
}

export interface SpacedRepetitionConcept {
  id: string;
  user_id: string;
  session_id: string;
  concept: string;
  subject: string;
  easiness_factor: number;
  interval: number;
  repetitions: number;
  review_by: string;
  created_at: string;
}

export interface SprintSetupData {
  subject: string;
  mood: Mood;
  duration: number;
  goal: SessionGoal;
  notes: string;
}
