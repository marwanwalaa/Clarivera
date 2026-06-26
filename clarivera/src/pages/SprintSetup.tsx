import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import type { Mood, SessionGoal, SprintSetupData } from '../types';
import MoodPicker from '../components/MoodPicker';
import { useAuthStore } from '../store/useAuthStore';
import { supabase } from '../lib/supabase';

const DURATIONS = [15, 25, 45, 60, 90, 120];

const GOALS: { value: SessionGoal; label: string; emoji: string }[] = [
  { value: 'understand', label: 'Understand deeply', emoji: '🧠' },
  { value: 'memorize', label: 'Memorize', emoji: '💾' },
  { value: 'practice', label: 'Practice problems', emoji: '✏️' },
  { value: 'review', label: 'Review & reinforce', emoji: '🔁' },
  { value: 'start', label: 'Just get started', emoji: '🚀' },
];

const slideVariants = {
  enter: { x: 50, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -50, opacity: 0 },
};

export default function SprintSetup() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [creating, setCreating] = useState(false);

  const [data, setData] = useState<SprintSetupData>({
    subject: '',
    mood: 'okay' as Mood,
    duration: 45,
    goal: 'understand' as SessionGoal,
    notes: '',
  });

  const canProceed = [
    data.subject.trim().length > 0,
    data.mood !== null,
    data.duration > 0,
    data.goal !== null,
  ][step] ?? true;

  const next = () => {
    if (step < 4) setStep(step + 1);
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleGenerate = async () => {
    if (!user) return;
    setCreating(true);

    const { data: session, error } = await supabase
      .from('sprint_sessions')
      .insert({
        user_id: user.id,
        subject: data.subject,
        mood: data.mood,
        duration: data.duration,
        goal: data.goal,
        notes: data.notes,
        status: 'setup',
        blocks: [],
        current_block_index: 0,
      })
      .select()
      .single();

    if (error || !session) {
      setCreating(false);
      return;
    }

    navigate(`/sprint/${session.id}/map`, { state: { setupData: data } });
  };

  const steps = [
    {
      question: 'What are you studying today?',
      hint: 'e.g. Thermodynamics chapter 3, or Spanish vocabulary',
      content: (
        <textarea
          value={data.subject}
          onChange={(e) => setData({ ...data, subject: e.target.value })}
          placeholder="e.g. Thermodynamics chapter 3, or Spanish vocabulary"
          autoFocus
          rows={3}
          className="w-full max-w-lg mx-auto block border-b-2 border-indigo-200 focus:border-[#3B2F6B] bg-transparent py-3 text-xl text-[#1E1347] outline-none transition-colors placeholder-indigo-200 resize-none font-display"
        />
      ),
    },
    {
      question: 'How are you feeling right now?',
      hint: 'Clarivera adapts your session to your energy.',
      content: (
        <MoodPicker
          value={data.mood}
          onChange={(mood) => setData({ ...data, mood })}
        />
      ),
    },
    {
      question: 'How long can you give me?',
      hint: 'Minutes you can fully commit to focused study.',
      content: (
        <div className="space-y-6 max-w-sm mx-auto">
          <div className="flex flex-wrap justify-center gap-3">
            {DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => setData({ ...data, duration: d })}
                className={`
                  px-5 py-3 rounded-full font-semibold text-sm transition-all duration-200
                  ${data.duration === d
                    ? 'bg-[#3B2F6B] text-white shadow-md scale-105'
                    : 'bg-white text-[#3B2F6B] border border-indigo-100 hover:border-indigo-300'}
                `}
              >
                {d}m
              </button>
            ))}
          </div>
          <p className="text-center text-indigo-500 font-semibold">
            {data.duration} minutes
          </p>
        </div>
      ),
    },
    {
      question: "What's your goal for this session?",
      hint: 'This shapes how Clarivera structures your sprint.',
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
          {GOALS.map((g) => (
            <button
              key={g.value}
              onClick={() => setData({ ...data, goal: g.value })}
              className={`
                flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200
                ${data.goal === g.value
                  ? 'border-amber-400 bg-amber-50 scale-[1.02]'
                  : 'border-indigo-100 bg-white hover:border-indigo-200'}
              `}
            >
              <span className="text-2xl">{g.emoji}</span>
              <span className="font-semibold text-[#1E1347] text-sm">{g.label}</span>
            </button>
          ))}
        </div>
      ),
    },
    {
      question: 'Anything I should know?',
      hint: 'Optional — e.g. exam tomorrow, first time seeing this topic.',
      content: (
        <textarea
          value={data.notes}
          onChange={(e) => setData({ ...data, notes: e.target.value })}
          placeholder="e.g. Exam tomorrow, haven't slept well, first time seeing this topic"
          rows={4}
          className="w-full max-w-lg mx-auto block border-b-2 border-indigo-200 focus:border-[#3B2F6B] bg-transparent py-3 text-lg text-[#1E1347] outline-none transition-colors placeholder-indigo-200 resize-none"
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      {/* Progress bar */}
      <div className="h-1 bg-indigo-100">
        <div
          className="h-full bg-[#3B2F6B] transition-all duration-500"
          style={{ width: `${((step + 1) / 5) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-xl">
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
              <p className="text-sm text-indigo-400 mb-2">{step + 1} of 5</p>
              <h2 className="font-display font-semibold text-3xl text-[#1E1347] mb-2">
                {steps[step].question}
              </h2>
              <p className="text-indigo-500 mb-10">{steps[step].hint}</p>
              {steps[step].content}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-12">
            <button
              onClick={back}
              className={`flex items-center gap-1 text-indigo-400 hover:text-indigo-700 transition-colors ${step === 0 ? 'invisible' : ''}`}
            >
              <ArrowLeft size={16} /> Back
            </button>

            {step < 4 ? (
              <button
                onClick={next}
                disabled={!canProceed}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-200
                  ${canProceed
                    ? 'bg-[#3B2F6B] text-white hover:bg-[#2A1D5E] hover:scale-105 shadow-md shadow-indigo-900/15'
                    : 'bg-indigo-100 text-indigo-300 cursor-not-allowed'}
                `}
              >
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={creating}
                className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold bg-[#3B2F6B] text-white hover:bg-[#2A1D5E] hover:scale-105 shadow-lg shadow-indigo-900/20 transition-all duration-200 disabled:opacity-60"
              >
                {creating ? 'Creating...' : 'Generate my sprint'} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
