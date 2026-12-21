/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp 250.000)
 */
export function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

/**
 * Menyamarkan NIK 16 digit untuk privasi (contoh: 3671********0088)
 */
export function maskNIK(nik = '') {
  const clean = String(nik).trim();
  if (clean.length < 8) return '****';
  return `${clean.slice(0, 4)}********${clean.slice(-4)}`;
}

/**
 * Format waktu lokal Indonesia ringkas
 */
export function formatTimeNow() {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  }) + ' WIB';
}