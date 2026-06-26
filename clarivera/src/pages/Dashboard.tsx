import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Clock, CheckCircle, XCircle, ChevronRight, BookOpen } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import type { SprintSession } from '../types';
import { formatDuration } from '../lib/sprintEngine';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function SessionModal({ session, onClose }: { session: SprintSession; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl p-6 max-w-md w-full shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="font-display font-semibold text-xl text-[#1E1347] mb-1">{session.subject}</h3>
          <p className="text-sm text-indigo-500 mb-4">
            {new Date(session.created_at).toLocaleDateString()} · {formatDuration(session.duration)}
          </p>

          {session.review_data ? (
            <>
              <p className="text-sm text-indigo-700 mb-4">{session.review_data.summary}</p>
              {(session.review_data.keyConcepts?.length ?? 0) > 0 && (
                <div>
                  <p className="text-xs font-semibold text-indigo-400 uppercase mb-2">Key concepts</p>
                  <ul className="space-y-1">
                    {session.review_data.keyConcepts?.map((c, i) => (
                      <li key={i} className="text-sm text-indigo-700 flex items-start gap-2">
                        <span className="text-amber-500 mt-0.5">•</span> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-indigo-400 italic">No review data available.</p>
          )}

          <button
            onClick={onClose}
            className="mt-6 w-full py-2 rounded-full border border-indigo-100 text-indigo-600 text-sm font-medium hover:bg-indigo-50 transition-colors"
          >
            Close
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, sessions, conceptsDue, fetchProfile, fetchSessions, fetchConceptsDue } = useUserStore();
  const [selectedSession, setSelectedSession] = useState<SprintSession | null>(null);
  const [resumeSession, setResumeSession] = useState<SprintSession | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchProfile(user.id);
    fetchSessions(user.id);
    fetchConceptsDue(user.id);
  }, [user]);

  useEffect(() => {
    // Check for resumable session
    const active = sessions.find((s) => s.status === 'active');
    if (active) setResumeSession(active);
  }, [sessions]);

  const completedSessions = sessions.filter((s) => s.status === 'completed' || s.status === 'abandoned');

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      {/* Ambient header */}
      <div className="relative overflow-hidden bg-[#1E1347] text-white px-6 pt-12 pb-16">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, #E8A94D, transparent)', transform: 'translate(30%, -30%)' }} />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-white/50 text-sm mb-2">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1 className="font-display font-semibold text-4xl mb-1">
              {getGreeting()}{profile?.name ? `, ${profile.name}` : ''}.
            </h1>
            <p className="text-white/60">
              {profile?.subject ? `Ready to study ${profile.subject}?` : 'Ready for your next sprint?'}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 -mt-6 pb-16">
        {/* Resume banner */}
        {resumeSession && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-amber-800 text-sm">Resume your sprint?</p>
              <p className="text-amber-600 text-xs">{resumeSession.subject} — left at block {resumeSession.current_block_index + 1}</p>
            </div>
            <button
              onClick={() => navigate(`/sprint/${resumeSession.id}/session`)}
              className="bg-amber-400 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-amber-500 transition-colors"
            >
              Resume
            </button>
          </motion.div>
        )}

        {/* Concepts due */}
        {conceptsDue.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-purple-50 border border-purple-100 rounded-2xl p-4 mb-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={14} className="text-purple-600" />
              <p className="font-semibold text-purple-800 text-sm">{conceptsDue.length} concept{conceptsDue.length > 1 ? 's' : ''} due for review</p>
            </div>
            <p className="text-purple-600 text-xs mb-3">Keep your memory sharp with a quick review sprint.</p>
            <button
              onClick={() => navigate('/sprint/new')}
              className="text-xs text-purple-700 font-semibold hover:underline"
            >
              Start review sprint →
            </button>
          </motion.div>
        )}

        {/* Main CTA */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => navigate('/sprint/new')}
          className="w-full bg-[#3B2F6B] text-white rounded-3xl p-6 text-left hover:bg-[#2A1D5E] hover:scale-[1.01] transition-all duration-200 shadow-lg shadow-indigo-900/15 mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-amber-400 rounded-xl flex items-center justify-center">
                  <Plus size={18} className="text-white" />
                </div>
                <span className="text-white/60 text-sm">New sprint</span>
              </div>
              <h2 className="font-display font-semibold text-2xl">Start a new sprint</h2>
              <p className="text-white/60 text-sm mt-1">Tell Clarivera what you're studying today</p>
            </div>
            <ChevronRight size={24} className="text-white/40" />
          </div>
        </motion.button>

        {/* Past sessions */}
        <div>
          <h3 className="font-display font-semibold text-[#1E1347] mb-4">Past sprints</h3>

          {completedSessions.length === 0 ? (
            <div className="text-center py-12 text-indigo-300">
              <p className="font-display text-lg mb-2">No sprints yet</p>
              <p className="text-sm">Your completed sessions will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {completedSessions.map((session) => (
                <motion.button
                  key={session.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setSelectedSession(session)}
                  className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm hover:border-indigo-100 border border-transparent transition-all text-left"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${session.status === 'completed' ? 'bg-emerald-100' : 'bg-red-50'}`}>
                    {session.status === 'completed'
                      ? <CheckCircle size={16} className="text-emerald-600" />
                      : <XCircle size={16} className="text-red-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#1E1347] truncate">{session.subject}</p>
                    <div className="flex items-center gap-3 text-xs text-indigo-400 mt-0.5">
                      <span>{new Date(session.created_at).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} /> {formatDuration(session.duration)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-indigo-200 flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedSession && (
        <SessionModal session={selectedSession} onClose={() => setSelectedSession(null)} />
      )}
    </div>
  );
}
