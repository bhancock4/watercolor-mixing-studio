import { supabase } from './client';

export async function signUp(email: string, password: string) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { error } = await supabase.auth.signUp({ email, password });
  return { error: error?.message };
}

export async function signIn(email: string, password: string) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error: error?.message };
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function resetPassword(email: string) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  return { error: error?.message };
}
