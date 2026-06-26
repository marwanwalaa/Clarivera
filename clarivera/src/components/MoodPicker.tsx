import type { Mood } from '../types';

const MOODS: { value: Mood; label: string; emoji: string; desc: string }[] = [
  { value: 'energized', label: 'Energized', emoji: '⚡', desc: 'Ready to push hard' },
  { value: 'focused', label: 'Focused', emoji: '🎯', desc: 'Clear and sharp' },
  { value: 'tired', label: 'Tired', emoji: '🌙', desc: 'Low energy today' },
  { value: 'anxious', label: 'Anxious', emoji: '🌀', desc: 'A little overwhelmed' },
  { value: 'okay', label: 'Just okay', emoji: '☁️', desc: 'Getting through it' },
];

interface MoodPickerProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
}

export default function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-lg mx-auto">
      {MOODS.map((mood) => (
        <button
          key={mood.value}
          onClick={() => onChange(mood.value)}
          className={`
            flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200
            ${value === mood.value
              ? 'border-amber-400 bg-amber-50 shadow-md scale-105'
              : 'border-transparent bg-white/60 hover:bg-white hover:shadow-sm hover:scale-102'
            }
          `}
        >
          <span className="text-3xl">{mood.emoji}</span>
          <span className="font-display font-semibold text-sm text-indigo-900">{mood.label}</span>
          <span className="text-xs text-indigo-600/70">{mood.desc}</span>
        </button>
      ))}
    </div>
  );
}
