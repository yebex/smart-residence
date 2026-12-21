import { SUPABASE_CONFIG, isSupabaseConfigured } from '../config/supabase.js';

/**
 * Lapisan komunikasi REST API Supabase.
 * Pisahkan query database di sini agar file tampilan (*View.js) tetap bersih.
 */
/**
 * Bangun header request untuk Supabase REST API.
 * Mendukung format key baru (sb_publishable_...) maupun legacy anon JWT.
 * Jika nanti user sudah login Supabase Auth, kirim accessToken JWT milik user.
 */
function buildHeaders(extra = {}, accessToken = null) {
  const headers = {
    apikey: SUPABASE_CONFIG.anonKey,
    ...extra
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else if (!SUPABASE_CONFIG.anonKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_CONFIG.anonKey}`;
  }
  return headers;
}

export async function fetchTable(tableName, query = '', accessToken = null) {
  if (!isSupabaseConfigured()) return null;

  const url = `${SUPABASE_CONFIG.url}/rest/v1/${tableName}${query}`;
  const res = await fetch(url, {
    headers: buildHeaders({}, accessToken)
  });
  if (!res.ok) throw new Error(`Gagal memuat tabel ${tableName}`);
  return res.json();
}

export async function insertRow(tableName, payload, accessToken = null) {
  if (!isSupabaseConfigured()) return null;

  const url = `${SUPABASE_CONFIG.url}/rest/v1/${tableName}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(
      {
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      accessToken
    ),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`Gagal menyimpan ke tabel ${tableName}`);
  return res.json();
}
	