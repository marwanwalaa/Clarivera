import { create } from 'zustand';
import type { SprintSession, ChatMessage, BlockEngagement } from '../types';
import { supabase } from '../lib/supabase';

interface SessionState {
  activeSession: SprintSession | null;
  chatMessages: ChatMessage[];
  blockEngagements: Record<string, BlockEngagement>;
  setActiveSession: (session: SprintSession | null) => void;
  updateSession: (updates: Partial<SprintSession>) => Promise<void>;
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  trackEngagement: (blockId: string, sessionId: string) => void;
  saveProgress: () => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;
}

let saveTimer: ReturnType<typeof setInterval> | null = null;

export const useSessionStore = create<SessionState>((set, get) => ({
  activeSession: null,
  chatMessages: [],
  blockEngagements: {},

  setActiveSession: (session) => {
    set({ activeSession: session });

    // Auto-save every 60 seconds
    if (saveTimer) clearInterval(saveTimer);
    if (session) {
      saveTimer = setInterval(() => get().saveProgress(), 60_000);
    }
  },

  updateSession: async (updates) => {
    const session = get().activeSession;
    if (!session) return;
    const updated = { ...session, ...updates };
    set({ activeSession: updated });
    await supabase
      .from('sprint_sessions')
      .update(updates)
      .eq('id', session.id);
  },

  addChatMessage: (msg) => {
    set((state) => ({ chatMessages: [...state.chatMessages, msg] }));

    // Track engagement
    const session = get().activeSession;
    if (session && msg.role === 'user') {
      const blockId = session.blocks[session.current_block_index]?.id;
      if (blockId) get().trackEngagement(blockId, session.id);
    }
  },

  clearChat: () => set({ chatMessages: [] }),

  trackEngagement: (blockId, sessionId) => {
    set((state) => {
      const current = state.blockEngagements[blockId] ?? {
        session_id: sessionId,
        block_id: blockId,
        interaction_count: 0,
        time_on_block: 0,
      };
      return {
        blockEngagements: {
          ...state.blockEngagements,
          [blockId]: { ...current, interaction_count: current.interaction_count + 1 },
        },
      };
    });
  },

  saveProgress: async () => {
    const session = get().activeSession;
    if (!session) return;
    await supabase
      .from('sprint_sessions')
      .update({
        current_block_index: session.current_block_index,
        status: session.status,
        blocks: session.blocks,
      })
      .eq('id', session.id);
  },

  loadSession: async (sessionId) => {
    const { data } = await supabase
      .from('sprint_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();
    if (data) {
      set({ activeSession: data });
    }
  },
}));
