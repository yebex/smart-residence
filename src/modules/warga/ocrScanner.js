import { appState, saveAppState } from '../../core/state.js';
import { formatRupiah } from '../../utils/formatters.js';
import { showToast } from '../../core/ui.js';
import { renderWargaView } from './wargaView.js';

export function runSmartOCRSimulation(mode) {
  const userUnit = appState.currentUser?.unit || 'A-12';
  const res = appState.residents.find((r) => r.unit === userUnit) || appState.residents[1];
  const box = document.getElementById('ocr-result-box');
  if (box) box.classList.remove('hidden');

  if (mode === 'duplicate') {
    box.className = 'p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs space-y-1';
    box.innerHTML = `<div class="font-extrabold">✕ DITOLAK OTOMATIS (ANTI-DUPLIKAT SHA-256)</div><div>Sidik jari gambar struk & Referensi <b>BCA-8821901</b> sudah pernah digunakan sebelumnya.</div>`;
    showToast('Struk ditolak: terdeteksi duplikat!', 'error');
    return;
  }

  if (mode === 'mismatch') {
    const wrongAmount = res.ipkl + res.ipl;
    const ref = 'OCR-' + Math.floor(100000 + Math.random() * 899999);
    appState.yellowQueue.unshift({
      id: 'YLW-' + Date.now().toString().slice(-3),
      unit: res.unit,
      name: res.name,
      expected: res.ipkl + res.ipl + res.uniqueCode,
      detected: wrongAmount,
      ref,
      note: `Selisih kode unik ${res.uniqueCode} — dialihkan ke Bendahara`
    });
    saveAppState();
    box.className = 'p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs space-y-1';
    box.innerHTML = `<div class="font-extrabold">⚠ JALUR KUNING — BUTUH VERIFIKASI BENDAHARA</div><div>Nominal terbaca OCR: <b>${formatRupiah(wrongAmount)}</b> (seharusnya ${formatRupiah(res.ipkl + res.ipl + res.uniqueCode)}). Transaksi diteruskan ke antrean Bendahara.</div>`;
    showToast('Nominal tidak memuat kode unik, masuk Antrean Kuning.', 'warning');
    return;
  }

  const totalPaid = res.ipkl + res.ipl + res.uniqueCode;
  const ref = 'BCA-' + Math.floor(1000000 + Math.random() * 8999999);
  res.paid = true;
  appState.kasBalance += totalPaid;
  appState.ledger.unshift({
    id: 'TRX-' + Date.now().toString().slice(-3),
    date: new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    desc: `Iuran IPKL+IPL Unit ${res.unit} (${res.name})`,
    amount: totalPaid,
    type: 'in',
    method: 'Auto-Verified OCR',
    ref
  });
  saveAppState();
  renderWargaView();
  const updatedBox = document.getElementById('ocr-result-box');
  if (updatedBox) {
    updatedBox.classList.remove('hidden');
    updatedBox.className = 'p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs space-y-1';
    updatedBox.innerHTML = `<div class="font-extrabold">✓ JALUR HIJAU AUTO-LUNAS (OCR COCOK 100%)</div><div>Nominal <b>${formatRupiah(totalPaid)}</b> & Kode Unik <b>${res.uniqueCode}</b> tervalidasi. Saldo kas lingkungan otomatis bertambah!</div>`;
  }
  showToast('Pembayaran tervalidasi otomatis & status LUNAS!', 'success');
}
