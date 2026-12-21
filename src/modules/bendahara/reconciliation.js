import { appState, saveAppState } from '../../core/state.js';
import { formatRupiah } from '../../utils/formatters.js';
import { openModal, closeModal, showToast } from '../../core/ui.js';
import { renderBendaharaView } from './kasView.js';

export function approveYellowTx(id) {
  const idx = appState.yellowQueue.findIndex((y) => y.id === id);
  if (idx === -1) return;
  const item = appState.yellowQueue[idx];
  appState.yellowQueue.splice(idx, 1);
  const res = appState.residents.find((r) => r.unit === item.unit);
  if (res) res.paid = true;
  appState.kasBalance += item.detected;
  appState.ledger.unshift({
    id: 'TRX-' + Date.now().toString().slice(-3),
    date: new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    desc: `Iuran Unit ${item.unit} (${item.name}) [Manual Approval]`,
    amount: item.detected,
    type: 'in',
    method: 'Approval Bendahara',
    ref: item.ref
  });
  saveAppState();
  renderBendaharaView();
  showToast(`Transaksi Unit ${item.unit} disetujui!`, 'success');
}

export function rejectYellowTx(id) {
  appState.yellowQueue = appState.yellowQueue.filter((y) => y.id !== id);
  saveAppState();
  renderBendaharaView();
  showToast('Transaksi antrean kuning ditolak.', 'warning');
}

export function calculateProRataFee() {
  const fee = Number(document.getElementById('calc-base-fee')?.value || 250000);
  const day = Math.min(30, Math.max(1, Number(document.getElementById('calc-entry-day')?.value || 15)));
  const remainingDays = 30 - day + 1;
  const proRata = Math.round((fee * (remainingDays / 30)) / 1000) * 1000;
  const latePenalty = Math.round(fee * 0.05);
  const out = document.getElementById('calc-prorata-result');
  if (out) out.innerHTML = `Sisa ${remainingDays} hari: <b>${formatRupiah(proRata)}</b> • Denda telat (5%): <b>${formatRupiah(latePenalty)}</b>`;
}

export function openNewExpenseModal() {
  openModal('Catat Pengeluaran Kas Lingkungan', `
    <form onsubmit="saveNewExpense(event)" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Keterangan Pengeluaran *</label><input type="text" id="exp-desc" required placeholder="Gaji Satpam / Perawatan Taman" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div><label class="block font-bold mb-1">Nominal (Rp) *</label><input type="number" id="exp-amount" required min="1000" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-rose-600 text-white font-bold">Simpan Pengeluaran</button>
    </form>
  `);
}

export function saveNewExpense(e) {
  e.preventDefault();
  const desc = document.getElementById('exp-desc').value.trim();
  const amount = Number(document.getElementById('exp-amount').value);
  appState.kasBalance -= amount;
  appState.ledger.unshift({
    id: 'TRX-' + Date.now().toString().slice(-3),
    date: new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    desc,
    amount,
    type: 'out',
    method: 'Pengeluaran Bendahara',
    ref: 'OUT-' + Math.floor(1000 + Math.random() * 9000)
  });
  closeModal();
  saveAppState();
  renderBendaharaView();
  showToast('Pengeluaran kas berhasil dicatat.', 'success');
}

export function issueNewMonthlyBills() {
  appState.residents.forEach((r) => { r.paid = false; });
  saveAppState();
  renderBendaharaView();
  showToast('Tagihan bulan baru diterbitkan untuk seluruh unit warga!', 'info');
}

export function openCorrectionModal(txId) {
  const tx = appState.ledger.find((x) => x.id === txId);
  if (!tx) return;
  openModal(`Jurnal Koreksi (${tx.id})`, `
    <form onsubmit="saveCorrectionTx(event, '${tx.id}')" class="space-y-3 text-xs">
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">Transaksi Asli: <b>${tx.desc}</b> (${formatRupiah(tx.amount)})</div>
      <div><label class="block font-bold mb-1">Alasan & Nilai Koreksi (Rp) *</label><input type="number" id="corr-amount" required value="${tx.amount}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Terbitkan Jurnal Koreksi</button>
    </form>
  `);
}

export function saveCorrectionTx(e, txId) {
  e.preventDefault();
  const tx = appState.ledger.find((x) => x.id === txId);
  const newAmt = Number(document.getElementById('corr-amount').value);
  const diff = newAmt - tx.amount;
  appState.kasBalance += (tx.type === 'in' ? diff : -diff);
  appState.ledger.unshift({
    id: 'COR-' + Date.now().toString().slice(-3),
    date: new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    desc: `Koreksi atas ${tx.id}: ${tx.desc}`,
    amount: Math.abs(diff),
    type: diff >= 0 ? tx.type : (tx.type === 'in' ? 'out' : 'in'),
    method: 'Jurnal Koreksi',
    ref: 'COR-' + tx.ref
  });
  closeModal();
  saveAppState();
  renderBendaharaView();
  showToast('Jurnal koreksi berhasil ditambahkan tanpa menghapus riwayat lama.', 'success');
}
