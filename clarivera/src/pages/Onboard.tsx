import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { LearningStyle, StruggleArea } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import { supabase } from '../lib/supabase';

const LEARNING_STYLES: { value: LearningStyle; label: string; emoji: string }[] = [
  { value: 'visual', label: 'Visual', emoji: '👁️' },
  { value: 'reading', label: 'By reading', emoji: '📖' },
  { value: 'doing', label: 'By doing', emoji: '✍️' },
  { value: 'mixed', label: 'Mixed', emoji: '🔀' },
];

const STRUGGLES: { value: StruggleArea; label: string; emoji: string }[] = [
  { value: 'focus', label: 'Focus', emoji: '🎯' },
  { value: 'understanding', label: 'Understanding', emoji: '🧩' },
  { value: 'memory', label: 'Memory', emoji: '🧠' },
  { value: 'motivation', label: 'Motivation', emoji: '🔥' },
];

const slideVariants = {
  enter: { x: 60, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -60, opacity: 0 },
};

export default function Onboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { fetchProfile } = useUserStore();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [learningStyle, setLearningStyle] = useState<LearningStyle | null>(null);
  const [struggle, setStruggle] = useState<StruggleArea | null>(null);
  const [saving, setSaving] = useState(false);

  const canAdvance = [
    name.trim().length > 0,
    subject.trim().length > 0,
    learningStyle !== null,
    struggle !== null,
  ][step];

  const next = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Save and finish
      if (!user) return;
      setSaving(true);
      await supabase.from('user_profiles').upsert({
        id: user.id,
        name: name.trim(),
        subject: subject.trim(),
        learning_style: learningStyle,
        struggle_area: struggle,
        onboarded: true,
      });
      await fetchProfile(user.id);
      navigate('/dashboard');
    }
  };

  const steps = [
    {
      question: "What's your name?",
      sub: "Let's make this personal.",
      content: (
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && canAdvance && next()}
          placeholder="Your first name"
          autoFocus
          className="w-full max-w-sm mx-auto block border-b-2 border-indigo-200 focus:border-[#3B2F6B] bg-transparent py-3 text-2xl text-center text-[#1E1347] outline-none transition-colors placeholder-indigo-200 font-display"
        />
      ),
    },
    {
      question: 'What do you study?',
      sub: 'e.g. Computer Science, Law, Medicine, Spanish',
      content: (
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && canAdvance && next()}
          placeholder="Your subject or field"
          autoFocus
          className="w-full max-w-sm mx-auto block border-b-2 border-indigo-200 focus:border-[#3B2F6B] bg-transparent py-3 text-2xl text-center text-[#1E1347] outline-none transition-colors placeholder-indigo-200 font-display"
        />
      ),
    },
    {
      question: 'How do you learn best?',
      sub: 'Pick what feels most natural.',
      content: (
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          {LEARNING_STYLES.map((s) => (
            <button
              key={s.value}
              onClick={() => setLearningStyle(s.value)}
              className={`
                flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-200
                ${learningStyle === s.value
                  ? 'border-amber-400 bg-amber-50 scale-105'
                  : 'border-indigo-100 bg-white hover:border-indigo-200 hover:shadow-sm'}
              `}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className="font-display font-semibold text-[#1E1347] text-sm">{s.label}</span>
            </button>
          ))}
        </div>
      ),
    },
    {
      question: "What's your biggest study struggle?",
      sub: "Be honest — Clarivera will adapt.",
      content: (
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          {STRUGGLES.map((s) => (
            <button
              key={s.value}
              onClick={() => setStruggle(s.value)}
              className={`
                flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-200
                ${struggle === s.value
                  ? 'border-amber-400 bg-amber-50 scale-105'
                  : 'border-indigo-100 bg-white hover:border-indigo-200 hover:shadow-sm'}
              `}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className="font-display font-semibold text-[#1E1347] text-sm">{s.label}</span>
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center px-6">
      {/* Progress dots */}
      <div className="flex gap-2 mb-12">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-[#3B2F6B]' : i < step ? 'w-4 bg-indigo-300' : 'w-4 bg-indigo-100'}`}
          />
        ))}
      </div>

      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="text-center"
          >
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#1E1347] mb-3">
              {steps[step].question}
            </h2>
            <p className="text-indigo-500 mb-10">{steps[step].sub}</p>
            {steps[step].content}
          </motion.div>
        </AnimatePresence>

        <motion.div className="flex justify-center mt-12">
          <button
            onClick={next}
            disabled={!canAdvance || saving}
            className={`
              flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all duration-200
              ${canAdvance && !saving
                ? 'bg-[#3B2F6B] text-white hover:bg-[#2A1D5E] hover:scale-105 shadow-lg shadow-indigo-900/20'
                : 'bg-indigo-100 text-indigo-300 cursor-not-allowed'}
            `}
          >
            {saving ? 'Setting up...' : step < 3 ? 'Continue' : 'Start learning'}
            {!saving && <ArrowRight size={16} />}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
