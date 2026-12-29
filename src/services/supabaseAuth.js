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

export async function signInWithEmailPassword(email, password) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: (email || '').trim().toLowerCase(),
    password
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
  // Default aman: akun baru berstatus 'pending' (akses menu terbatas) sampai ditautkan ke unit/peran oleh Admin/RT
  let roleKey = 'pending';
  let unit = '';
  let residentType = null;
  let linked = false;

  // Cek tabel user_roles jika sudah dibuat di Supabase
  try {
    const supabase = getSupabaseClient();
    if (supabase && user.email) {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role_key, unit, resident_type')
        .eq('email', user.email.toLowerCase())
        .maybeSingle();

      if (!error && data?.role_key) {
        roleKey = data.role_key;
        unit = data.unit || '';
        residentType = data.resident_type || null;
        linked = Boolean(unit && unit !== '-');
      } else if (error) {
        // Fallback jika kolom resident_type belum ada di tabel lama
        const fallback = await supabase
          .from('user_roles')
          .select('role_key, unit')
          .eq('email', user.email.toLowerCase())
          .maybeSingle();
        if (fallback.data?.role_key) {
          roleKey = fallback.data.role_key;
          unit = fallback.data.unit || '';
          linked = Boolean(unit && unit !== '-');
        }
      }
    }
  } catch {
    // Jika tabel user_roles belum ada, tetap gunakan role terbatas 'pending'
  }

  return {
    id: user.id,
    email: user.email || '',
    name: meta.full_name || meta.name || user.email || 'Pengguna Google',
    roleKey,
    unit,
    residentType,
    linked,
    linkStatus: linked ? 'linked' : 'unlinked',
    phone: user.phone || '-',
    avatarUrl: meta.avatar_url || meta.picture || '',
    authProvider: 'Google'
  };
}

export async function fetchMyRegistrationRequest(email) {
  const supabase = getSupabaseClient();
  if (!supabase || !email) return null;
  const { data, error } = await supabase
    .from('registration_requests')
    .select('*')
    .eq('email', email.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

export async function submitRegistrationRequest(req) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const payload = {
    email: (req.email || '').toLowerCase(),
    auth_user_id: req.authUserId || null,
    reg_type: req.regType,
    full_name: req.fullName,
    block: req.block || null,
    unit: req.unit || null,
    nik: req.nik || null,
    occupancy: req.occupancy || null,
    ktp_file: req.ktpFile || null,
    division: req.division || null,
    admin_it_approved: false,
    rt_approved: false,
    status: 'pending'
  };
  const { data, error } = await supabase
    .from('registration_requests')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function approveRegistrationInSupabase(reqId, approverRole, currentReq) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const nextAdminIt = approverRole === 'admin_it' ? true : Boolean(currentReq.adminItApproved);
  const nextRt = approverRole === 'rt' ? true : Boolean(currentReq.rtApproved);
  const nextStatus = nextAdminIt && nextRt ? 'approved' : 'pending';
  const { data, error } = await supabase
    .from('registration_requests')
    .update({
      admin_it_approved: nextAdminIt,
      rt_approved: nextRt,
      status: nextStatus,
      updated_at: new Date().toISOString()
    })
    .eq('id', reqId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
