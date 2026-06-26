import type { Mood, LearningStyle, StruggleArea } from '../types';

export interface AdaptiveContext {
  mood: Mood;
  learningStyle: LearningStyle;
  struggleArea: StruggleArea;
  interactionCount: number;
  timeOnBlock: number; // seconds
}

export function shouldSuggestSimplerMode(ctx: AdaptiveContext): boolean {
  return ctx.interactionCount < 2 && ctx.timeOnBlock > 300; // 5+ min with <2 interactions
}

export function getAdaptiveTone(mood: Mood): string {
  const tones: Record<Mood, string> = {
    tired: 'gentle and supportive, using short sentences and familiar analogies',
    anxious: 'calm and structured, breaking things into small clear steps with reassurance',
    energized: 'engaging and challenging, pushing for deeper understanding',
    focused: 'clear and precise, matching the student\'s flow state',
    okay: 'warm and encouraging, building momentum gradually',
  };
  return tones[mood];
}

export function getMoodPedagogyHints(mood: Mood): string[] {
  const hints: Record<Mood, string[]> = {
    tired: [
      'Use short-form retrieval — quick questions, not essays',
      'No new concepts — work with what they already know',
      'Use analogies to familiar things',
      'Shorter blocks, more frequent check-ins',
    ],
    anxious: [
      'Structured step-by-step approach',
      'Reassuring language throughout',
      'Start with something they already know well',
      'Smaller, achievable tasks',
    ],
    energized: [
      'Challenge prompts — push for deeper explanation',
      'Optional extension tasks',
      'Encourage connections to other concepts',
      'Longer focused work periods',
    ],
    focused: [
      'Minimal interruption to flow',
      'Precise, efficient explanations',
      'Build on momentum',
    ],
    okay: [
      'Warm, encouraging tone',
      'Celebrate small wins',
      'Gradual challenge increase',
    ],
  };
  return hints[mood];
}
