/**
 * Konfigurasi Supabase (Free Tier) untuk SmartResidence
 * Cara mengisi:
 * 1. Buka https://supabase.com -> Project Settings -> API
 * 2. Salin "Project URL" ke SUPABASE_URL
 * 3. Salin "anon public key" ke SUPABASE_ANON_KEY
 */
export const SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-ID.supabase.co',
  anonKey: 'YOUR-SUPABASE-ANON-PUBLIC-KEY'
};

/**
 * Helper untuk memeriksa apakah kredensial Supabase sudah diisi.
 * Jika belum, aplikasi otomatis berjalan menggunakan penyimpanan lokal / demo mode.
 */
export function isSupabaseConfigured() {
  return (
    SUPABASE_CONFIG.url.startsWith('https://') &&
    !SUPABASE_CONFIG.url.includes('YOUR-PROJECT-ID') &&
    !SUPABASE_CONFIG.anonKey.includes('YOUR-SUPABASE-ANON-PUBLIC-KEY')
  );
}
