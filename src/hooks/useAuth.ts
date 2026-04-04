import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import * as auth from '@/lib/supabase/auth';

interface AuthState {
  user: User | null;
  loading: boolean;
  showAuthModal: boolean;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true,
  showAuthModal: false,

  signUp: async (email, password) => {
    const result = await auth.signUp(email, password);
    return { error: result.error ?? undefined };
  },

  signIn: async (email, password) => {
    const result = await auth.signIn(email, password);
    return { error: result.error ?? undefined };
  },

  signOut: async () => {
    await auth.signOut();
    set({ user: null });
  },

  openAuthModal: () => set({ showAuthModal: true }),
  closeAuthModal: () => set({ showAuthModal: false }),
}));

/** Call once on app mount. Returns unsubscribe function. */
export function initAuth(): () => void {
  if (!supabase) {
    useAuth.setState({ loading: false });
    return () => {};
  }

  // Check existing session
  supabase.auth.getSession().then(({ data: { session } }) => {
    useAuth.setState({ user: session?.user ?? null, loading: false });
  });

  // Subscribe to auth changes
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    useAuth.setState({ user: session?.user ?? null, showAuthModal: false });
  });

  return () => subscription.unsubscribe();
}
