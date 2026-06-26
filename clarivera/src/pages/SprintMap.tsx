import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Loader2 } from 'lucide-react';
import type { SprintSetupData } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import { useSessionStore } from '../store/useSessionStore';
import { generateSprintPlan } from '../lib/anthropic';
import { supabase } from '../lib/supabase';
import BlockCard from '../components/BlockCard';
import CognitiveLoadChart from '../components/CognitiveLoadChart';
import { formatDuration } from '../lib/sprintEngine';

export default function SprintMap() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { profile, fetchProfile } = useUserStore();
  const { setActiveSession } = useSessionStore();

  const [session, setSession] = useState<import('../types').SprintSession | null>(null);
  const [generating, setGenerating] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || !user) return;
    if (!profile) fetchProfile(user.id);
    loadAndGenerate();
  }, [id, user]);

  const loadAndGenerate = async () => {
    if (!id || !user) return;
    setGenerating(true);

    try {
      // Load the session
      const { data: sessionData } = await supabase
        .from('sprint_sessions')
        .select('*')
        .eq('id', id)
        .single();

      if (!sessionData) { setError('Session not found.'); return; }

      // If blocks already generated, just show them
      if (sessionData.blocks && sessionData.blocks.length > 0) {
        setSession(sessionData);
        setGenerating(false);
        return;
      }

      // Need profile for AI generation
      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!userProfile) { setError('Profile not found.'); return; }

      const setupData: SprintSetupData = location.state?.setupData ?? {
        subject: sessionData.subject,
        mood: sessionData.mood,
        duration: sessionData.duration,
        goal: sessionData.goal,
        notes: sessionData.notes,
      };

      const blocks = await generateSprintPlan(setupData, userProfile);

      // Save blocks to DB
      await supabase
        .from('sprint_sessions')
        .update({ blocks })
        .eq('id', id);

      setSession({ ...sessionData, blocks });
    } catch (err) {
      setError('Failed to generate sprint plan. Please try again.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleBegin = () => {
    if (!session) return;
    setActiveSession(session);
    navigate(`/sprint/${id}/session`);
  };

  if (generating) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center gap-4">
        <Loader2 size={40} className="animate-spin text-[#3B2F6B]" />
        <p className="font-display font-semibold text-[#1E1347] text-xl">Building your sprint...</p>
        <p className="text-indigo-500 text-sm">Clarivera is thinking about how you learn best.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-red-600 text-center">{error}</p>
        <button onClick={() => navigate('/dashboard')} className="text-indigo-600 hover:underline">
          Back to dashboard
        </button>
      </div>
    );
  }

  if (!session) return null;

  const totalDuration = session.blocks.reduce((s, b) => s + b.duration, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      {/* Header */}
      <div className="bg-[#1E1347] text-white px-6 pt-10 pb-8">
        <div className="max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-white/50 text-sm mb-1">Your sprint plan</p>
            <h1 className="font-display font-semibold text-3xl mb-1">{session.subject}</h1>
            <p className="text-white/60 text-sm">
              {session.blocks.length} blocks · {formatDuration(totalDuration)}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Cognitive load chart */}
        {session.blocks.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-4 mb-6 border border-indigo-50"
          >
            <CognitiveLoadChart blocks={session.blocks} />
          </motion.div>
        )}

        {/* Block timeline */}
        <div className="space-y-3 mb-8">
          {session.blocks.map((block, i) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <BlockCard block={block} index={i} />
            </motion.div>
          ))}
        </div>

        {/* Begin button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center"
        >
          <button
            onClick={handleBegin}
            className="flex items-center gap-3 bg-[#3B2F6B] text-white px-10 py-4 rounded-full text-lg font-semibold hover:bg-[#2A1D5E] hover:scale-105 transition-all duration-200 shadow-xl shadow-indigo-900/20"
          >
            <Play size={20} fill="currentColor" />
            Begin sprint
          </button>
        </motion.div>
      </div>
    </div>
  );
}
