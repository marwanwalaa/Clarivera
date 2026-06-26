import type { Mood, SessionGoal, SprintBlock } from '../types';

export function getMoodLabel(mood: Mood): string {
  const labels: Record<Mood, string> = {
    energized: 'Energized',
    focused: 'Focused',
    tired: 'Tired',
    anxious: 'Anxious',
    okay: 'Just okay',
  };
  return labels[mood];
}

export function getGoalLabel(goal: SessionGoal): string {
  const labels: Record<SessionGoal, string> = {
    understand: 'Understand deeply',
    memorize: 'Memorize',
    practice: 'Practice problems',
    review: 'Review & reinforce',
    start: 'Just get started',
  };
  return labels[goal];
}

export function getBlockTypeLabel(type: SprintBlock['type']): string {
  const labels: Record<SprintBlock['type'], string> = {
    deep_focus: 'Deep focus',
    active_recall: 'Active recall',
    break: 'Break',
    review: 'Review',
    easy_win: 'Easy win',
  };
  return labels[type];
}

export function getBlockTypeColor(type: SprintBlock['type']): string {
  const colors: Record<SprintBlock['type'], string> = {
    deep_focus: 'bg-indigo-800 text-white',
    active_recall: 'bg-amber-500 text-white',
    break: 'bg-emerald-600 text-white',
    review: 'bg-purple-600 text-white',
    easy_win: 'bg-sky-500 text-white',
  };
  return colors[type];
}

export function computeCognitiveLoadPoints(blocks: SprintBlock[]): { x: number; y: number }[] {
  if (blocks.length === 0) return [];

  let elapsed = 0;
  const points: { x: number; y: number }[] = [];
  const totalDuration = blocks.reduce((sum, b) => sum + b.duration, 0);

  points.push({ x: 0, y: 0 });

  for (const block of blocks) {
    const startX = (elapsed / totalDuration) * 100;
    const endX = ((elapsed + block.duration) / totalDuration) * 100;
    const load = block.cognitiveLoad;

    points.push({ x: startX, y: load });
    points.push({ x: endX, y: load });

    elapsed += block.duration;
  }

  points.push({ x: 100, y: 0 });
  return points;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
