import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Loader2, Lightbulb, BookOpen, Zap } from 'lucide-react';
import type { SprintReviewData } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import { useSessionStore } from '../store/useSessionStore';
import { generateSessionReview } from '../lib/anthropic';
import { supabase } from '../lib/supabase';
import { sm2Update, extractConceptsFromSummary } from '../lib/spacedRepetition';

export default function SprintReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, fetchProfile } = useUserStore();
  const { activeSession, chatMessages, setActiveSession } = useSessionStore();

  const [review, setReview] = useState<SprintReviewData | null>(null);
  const [session, setSession] = useState(activeSession);
  const [generating, setGenerating] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || !user) return;
    if (!profile) fetchProfile(user.id);
    loadReview();
  }, [id, user]);

  const loadReview = async () => {
    if (!id || !user) return;

    try {
      const { data: sessionData } = await supabase
        .from('sprint_sessions')
        .select('*')
        .eq('id', id)
        .single();

      if (!sessionData) { setError('Session not found.'); return; }
      setSession(sessionData);

      // If review already exists
      if (sessionData.review_data) {
        setReview(sessionData.review_data as SprintReviewData);
        setGenerating(false);
        return;
      }

      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!userProfile) { setError('Profile not found.'); return; }

      const reviewData = await generateSessionReview(sessionData, userProfile, chatMessages);

      // Save review to session
      await supabase
        .from('sprint_sessions')
        .update({ review_data: reviewData })
        .eq('id', id);

      // Save spaced repetition concepts
      const concepts = extractConceptsFromSummary(reviewData.summary, reviewData.keyConcepts);
      for (const concept of concepts) {
        const result = sm2Update({ easinessFactor: 2.5, interval: 1, repetitions: 0 }, 3);
        await supabase.from('spaced_repetition_concepts').insert({
          user_id: user.id,
          session_id: id,
          concept,
          subject: sessionData.subject,
          easiness_factor: result.easinessFactor,
          interval: result.interval,
          repetitions: result.repetitions,
          review_by: result.reviewBy.toISOString().split('T')[0],
        });
      }

      setReview(reviewData);
    } catch (err) {
      setError('Failed to generate review.');
      console.error(err);
    } finally {
      setGenerating(false);
      setActiveSession(null);
    }
  };

  const handleDone = () => {
    navigate('/dashboard');
  };

  if (generating) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center gap-4">
        <Loader2 size={36} className="animate-spin text-[#3B2F6B]" />
        <p className="font-display font-semibold text-[#1E1347] text-xl">Reflecting on your session...</p>
        <p className="text-indigo-500 text-sm">Clarivera is building your review.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-red-600 text-center">{error}</p>
        <button onClick={handleDone} className="text-indigo-600 hover:underline">Back to dashboard</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      {/* Header */}
      <div className="bg-[#1E1347] text-white px-6 pt-12 pb-10">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-5xl mb-4">🎯</p>
            <h1 className="font-display font-semibold text-3xl mb-2">Sprint complete</h1>
            <p className="text-white/60">{session?.subject}</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

        {/* Mood delta */}
        {review?.moodDelta && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-5 border border-indigo-50"
          >
            <p className="text-xs font-semibold text-indigo-400 uppercase mb-2">Session vibe</p>
            <p className="text-[#1E1347]">{review.moodDelta}</p>
          </motion.div>
        )}

        {/* Summary */}
        {review?.summary && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-5 border border-indigo-50"
          >
            <div className="flex items-center gap-2 mb-3">
              <BookOpen size={16} className="text-[#3B2F6B]" />
              <p className="text-xs font-semibold text-indigo-400 uppercase">What you covered</p>
            </div>
            <p className="text-[#1E1347] leading-relaxed">{review.summary}</p>
          </motion.div>
        )}

        {/* Key concepts */}
        {(review?.keyConcepts?.length ?? 0) > 0 && review && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-5 border border-indigo-50"
          >
            <p className="text-xs font-semibold text-indigo-400 uppercase mb-3">Key concepts</p>
            <ul className="space-y-2">
              {review.keyConcepts.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#1E1347]">
                  <span className="text-amber-500 mt-0.5 font-bold">·</span> {c}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Memory anchors */}
        {(review?.memoryAnchors?.length ?? 0) > 0 && review && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-amber-50 rounded-2xl p-5 border border-amber-100"
          >
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-amber-600" />
              <p className="text-xs font-semibold text-amber-600 uppercase">Memory anchors</p>
            </div>
            <ul className="space-y-2">
              {review.memoryAnchors.map((a, i) => (
                <li key={i} className="text-sm text-amber-800 italic">"{a}"</li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Follow-up suggestions */}
        {(review?.followUpSuggestions?.length ?? 0) > 0 && review && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-5 border border-indigo-50"
          >
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={16} className="text-indigo-500" />
              <p className="text-xs font-semibold text-indigo-400 uppercase">Clarivera suggests</p>
            </div>
            <ul className="space-y-3">
              {review.followUpSuggestions.map((s, i) => (
                <li key={i} className="text-sm text-[#1E1347] flex items-start gap-2">
                  <span className="text-indigo-300 font-bold">{i + 1}.</span> {s}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Done button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center pt-4 pb-8"
        >
          <button
            onClick={handleDone}
            className="flex items-center gap-2 bg-[#3B2F6B] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#2A1D5E] hover:scale-105 transition-all duration-200 shadow-lg shadow-indigo-900/20"
          >
            <Home size={18} />
            Save and return to dashboard
          </button>
        </motion.div>
      </div>
    </div>
  );
}
