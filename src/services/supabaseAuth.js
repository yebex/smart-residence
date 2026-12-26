import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_CONFIG, isSupabaseConfigured } from '../config/supabase.js';

let client = null;

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }
  return client;
}

export async function signInWithGoogle() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo }
  });
  if (error) throw error;
  return data;
}

export async function getCurrentSession() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data?.session || null;
}

export async function signOutSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function buildProfileFromSession(session) {
  const user = session?.user;
  if (!user) return null;

  const meta = user.user_metadata || {};
  let roleKey = 'warga';
  let unit = '-';

  // Cek tabel user_roles jika sudah dibuat di Supabase (default aman: 'warga')
  try {
    const supabase = getSupabaseClient();
    if (supabase && user.email) {
      const { data } = await supabase
        .from('user_roles')
        .select('role_key, unit')
        .eq('email', user.email.toLowerCase())
        .maybeSingle();
      if (data?.role_key) roleKey = data.role_key;
      if (data?.unit) unit = data.unit;
    }
  } catch {
    // Jika tabel user_roles belum ada, tetap gunakan role default 'warga'
  }

  return {
    id: user.id,
    email: user.email || '',
    name: meta.full_name || meta.name || user.email || 'Pengguna Google',
    roleKey,
    unit,
    phone: user.phone || '-',
    avatarUrl: meta.avatar_url || meta.picture || '',
    authProvider: 'Google'
  };
}
