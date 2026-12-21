import { SUPABASE_CONFIG, isSupabaseConfigured } from '../config/supabase.js';

/**
 * Lapisan komunikasi REST API Supabase.
 * Pisahkan query database di sini agar file tampilan (*View.js) tetap bersih.
 */
export async function fetchTable(tableName, query = '') {
  if (!isSupabaseConfigured()) return null;

  const url = `${SUPABASE_CONFIG.url}/rest/v1/${tableName}${query}`;
  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`
    }
  });
  if (!res.ok) throw new Error(`Gagal memuat tabel ${tableName}`);
  return res.json();
}

export async function insertRow(tableName, payload) {
  if (!isSupabaseConfigured()) return null;

  const url = `${SUPABASE_CONFIG.url}/rest/v1/${tableName}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      Prefer: 'return=representation'
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`Gagal menyimpan ke tabel ${tableName}`);
  return res.json();
}
	