import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function getAuthenticatedProfile() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { supabase: null, user: null, profile: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, profile: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { supabase, user, profile };
}

export async function requireAdmin() {
  const { supabase, user, profile } = await getAuthenticatedProfile();
  if (!supabase || !user || !profile || profile.role !== 'admin') {
    return { authorized: false as const, supabase, user, profile };
  }
  return { authorized: true as const, supabase, user, profile };
}
