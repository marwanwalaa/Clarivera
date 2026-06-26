import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pause } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import { useSessionStore } from '../store/useSessionStore';
import { supabase } from '../lib/supabase';
import Timer from '../components/Timer';
import ProgressBar from '../components/ProgressBar';
import ChatPanel from '../components/ChatPanel';
import MicroPrompt from '../components/MicroPrompt';
import { getBlockTypeLabel, getBlockTypeColor } from '../lib/sprintEngine';

const BREAK_FACTS = [
  'Your brain consolidates memories during rest — this break is actually studying.',
  'The hippocampus strengthens neural connections when you step back.',
  'Brief breaks improve sustained attention by up to 40%.',
  'Spacing out your learning is more effective than massed practice.',
];

export default function SprintSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, fetchProfile } = useUserStore();
  const { activeSession, setActiveSession, updateSession, chatMessages, addChatMessage, clearChat, saveProgress } = useSessionStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [blockTotal, setBlockTotal] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [blockFact] = useState(() => BREAK_FACTS[Math.floor(Math.random() * BREAK_FACTS.length)]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load session if not in store
  useEffect(() => {
    if (!id || !user) return;
    if (!profile) fetchProfile(user.id);

    if (!activeSession || activeSession.id !== id) {
      supabase.from('sprint_sessions').select('*').eq('id', id).single().then(({ data }) => {
        if (data) setActiveSession(data);
      });
    }
  }, [id, user]);

  // Start/reset timer when block changes
  useEffect(() => {
    if (!activeSession) return;
    const block = activeSession.blocks[activeSession.current_block_index];
    if (!block) return;

    const secs = block.duration * 60;
    setTimeLeft(secs);
    setBlockTotal(secs);
    clearChat();

    // Mark session as active
    if (activeSession.status !== 'active') {
      updateSession({ status: 'active', started_at: new Date().toISOString() });
    }
  }, [activeSession?.current_block_index, activeSession?.id]);

  // Countdown timer
  useEffect(() => {
    if (!activeSession) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          handleBlockEnd();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [activeSession?.current_block_index, activeSession?.id]);

  const handleBlockEnd = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!activeSession) return;

    const isLast = activeSession.current_block_index >= activeSession.blocks.length - 1;

    if (isLast) {
      await updateSession({ status: 'completed', completed_at: new Date().toISOString() });
      navigate(`/sprint/${id}/review`);
    } else {
      // Breathing transition
      setBreathing(true);
      await saveProgress();
      setTimeout(async () => {
        await updateSession({ current_block_index: activeSession.current_block_index + 1 });
        setBreathing(false);
      }, 3000);
    }
  }, [activeSession, id, navigate]);

  const handleQuit = async (abandon: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!activeSession) return;

    if (abandon) {
      await updateSession({ status: 'abandoned' });
      navigate('/dashboard');
    } else {
      // Pause — just go to dashboard (session stays active for resume)
      await saveProgress();
      navigate('/dashboard');
    }
  };

  // Block nav away prevention
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  if (!activeSession || !profile) {
    return (
      <div className="min-h-screen bg-[#1E1347] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-amber-400 rounded-full animate-spin" />
      </div>
    );
  }

  const currentBlock = activeSession.blocks[activeSession.current_block_index];
  if (!currentBlock) return null;

  const overallProgress =
    ((activeSession.current_block_index / activeSession.blocks.length) * 100) +
    (((blockTotal - timeLeft) / blockTotal) * (100 / activeSession.blocks.length));

  const isBreak = currentBlock.type === 'break';
  const timeRemainingMins = Math.ceil(timeLeft / 60);

  return (
    <div className="min-h-screen bg-[#1E1347] flex flex-col text-white overflow-hidden">
      {/* Session progress bar */}
      <ProgressBar progress={overallProgress} className="fixed top-0 left-0 right-0 z-10" />

      {/* Quit button */}
      <button
        onClick={() => setShowQuitModal(true)}
        className="fixed top-3 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
      >
        <X size={18} />
      </button>

      {/* Breathing transition */}
      <AnimatePresence>
        {breathing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-[#1E1347] flex flex-col items-center justify-center gap-4"
          >
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 3, ease: 'easeInOut' }}
              className="w-24 h-24 rounded-full bg-white/10"
            />
            <p className="font-display font-light text-2xl text-white/80">Breathe.</p>
            <p className="text-white/40 text-sm">Next block coming up...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row pt-6">
        {/* Left panel */}
        <div className="flex-1 flex flex-col items-center justify-start px-6 pt-8 pb-6 lg:max-w-lg">
          {/* Block badge */}
          <div className="flex items-center gap-2 mb-6">
            <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getBlockTypeColor(currentBlock.type)}`}>
              {getBlockTypeLabel(currentBlock.type)}
            </span>
            <span className="text-white/40 text-xs">
              Block {activeSession.current_block_index + 1} of {activeSession.blocks.length}
            </span>
          </div>

          {/* Timer */}
          <Timer secondsRemaining={timeLeft} totalSeconds={blockTotal} className="mb-6" />

          {/* Block title */}
          <h1 className="font-display font-semibold text-2xl text-center mb-3 leading-tight">
            {currentBlock.title}
          </h1>
          <p className="text-white/60 text-center text-sm mb-8 max-w-sm leading-relaxed">
            {currentBlock.description}
          </p>

          {/* Break special view */}
          {isBreak ? (
            <div className="bg-white/5 rounded-2xl p-5 max-w-sm text-center">
              <p className="text-2xl mb-3">🌿</p>
              <p className="text-white/70 text-sm leading-relaxed">{blockFact}</p>
            </div>
          ) : (
            <MicroPrompt prompts={currentBlock.aiPrompts} className="max-w-sm w-full" />
          )}

          {/* Manual next block */}
          <button
            onClick={handleBlockEnd}
            className="mt-8 text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1"
          >
            <Pause size={12} /> Skip to next block
          </button>
        </div>

        {/* Right panel — chat */}
        {!isBreak && (
          <div className="w-full lg:w-96 flex flex-col px-4 pb-6 lg:pt-8 lg:pr-6">
            <ChatPanel
              messages={chatMessages}
              onAddMessage={addChatMessage}
              user={profile}
              session={activeSession}
              currentBlock={currentBlock}
              timeRemaining={timeRemainingMins}
              className="flex-1"
            />
          </div>
        )}
      </div>

      {/* Quit modal */}
      <AnimatePresence>
        {showQuitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#2A1D5E] rounded-3xl p-6 max-w-sm w-full text-center"
            >
              <p className="text-2xl mb-3">⏸️</p>
              <h3 className="font-display font-semibold text-xl mb-2">Your sprint is still active</h3>
              <p className="text-white/60 text-sm mb-6">Want to pause and come back, or end the session?</p>
              <div className="space-y-2">
                <button
                  onClick={() => handleQuit(false)}
                  className="w-full py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors font-medium"
                >
                  Pause — save & exit
                </button>
                <button
                  onClick={() => handleQuit(true)}
                  className="w-full py-3 rounded-full bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors font-medium"
                >
                  End sprint
                </button>
                <button
                  onClick={() => setShowQuitModal(false)}
                  className="w-full py-3 rounded-full text-white/40 hover:text-white/60 transition-colors text-sm"
                >
                  Keep going
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
