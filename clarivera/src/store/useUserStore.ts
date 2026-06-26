import { create } from 'zustand';
import type { UserProfile, SprintSession, SpacedRepetitionConcept } from '../types';
import { supabase } from '../lib/supabase';
import { isDueForReview } from '../lib/spacedRepetition';

interface UserState {
  profile: UserProfile | null;
  sessions: SprintSession[];
  conceptsDue: SpacedRepetitionConcept[];
  loading: boolean;
  setProfile: (profile: UserProfile | null) => void;
  fetchProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  fetchSessions: (userId: string) => Promise<void>;
  fetchConceptsDue: (userId: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  sessions: [],
  conceptsDue: [],
  loading: false,

  setProfile: (profile) => set({ profile }),

  fetchProfile: async (userId) => {
    set({ loading: true });
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    set({ profile: data ?? null, loading: false });
  },

  updateProfile: async (updates) => {
    const profile = get().profile;
    if (!profile) return;
    const { data } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', profile.id)
      .select()
      .single();
    if (data) set({ profile: data });
  },

  fetchSessions: async (userId) => {
    const { data } = await supabase
      .from('sprint_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    set({ sessions: data ?? [] });
  },

  fetchConceptsDue: async (userId) => {
    const { data } = await supabase
      .from('spaced_repetition_concepts')
      .select('*')
      .eq('user_id', userId);
    const due = (data ?? []).filter((c) => isDueForReview(c.review_by));
    set({ conceptsDue: due });
  },
}));
