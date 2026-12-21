/**
 * Konfigurasi mode aplikasi berdasarkan halaman yang dibuka:
 * - index.html -> window.APP_MODE = 'production' (default aman)
 * - demo.html  -> window.APP_MODE = 'demo'
 */
export function getAppMode() {
  return typeof window !== 'undefined' && window.APP_MODE === 'demo'
    ? 'demo'
    : 'production';
}

export function isDemoMode() {
  return getAppMode() === 'demo';
}
