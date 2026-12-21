import { appState } from '../../core/state.js';
import { formatRupiah } from '../../utils/formatters.js';
import { calculateProRataFee } from './reconciliation.js';

export function renderBendaharaView() {
  const isReadOnly = appState.currentUser?.roleKey !== 'bendahara';
  const roBanner = document.getElementById('bendahara-readonly-banner');
  if (roBanner) roBanner.classList.toggle('hidden', !isReadOnly);

  document.querySelectorAll('.bendahara-action-btn').forEach((el) => {
    el.classList.toggle('hidden', isReadOnly);
  });

  const paidCount = appState.residents.filter((r) => r.paid).length;
  const totalUnits = appState.residents.length;
  const pct = totalUnits ? Math.round((paidCount / totalUnits) * 100) : 0;

  document.getElementById('kpi-kas-balance').textContent = formatRupiah(appState.kasBalance);
  document.getElementById('kpi-compliance').textContent = `${pct}% (${paidCount}/${totalUnits})`;
  document.getElementById('kpi-yellow-queue').textContent = `${appState.yellowQueue.length} Transaksi`;
  document.getElementById('kpi-total-units').textContent = `${totalUnits} Unit`;

  document.getElementById('bendahara-yellow-list').innerHTML = appState.yellowQueue.length
    ? appState.yellowQueue.map((y) => `
      <div class="p-3 rounded-xl border border-amber-200 bg-amber-50/70 space-y-2 text-xs">
        <div class="flex justify-between font-bold text-slate-900">
          <span>Unit ${y.unit} • ${y.name}</span>
          <span class="text-amber-700">${formatRupiah(y.detected)}</span>
        </div>
        <div class="text-[11px] text-slate-600">${y.note} (Tagihan: ${formatRupiah(y.expected)})</div>
        ${isReadOnly ? `<div class="text-[10px] font-bold text-slate-500">🔒 Menunggu tindakan Bendahara</div>` : `
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onclick="approveYellowTx('${y.id}')" class="min-h-[36px] py-1.5 rounded-lg bg-emerald-600 text-white font-bold">✓ Setujui</button>
          <button type="button" onclick="rejectYellowTx('${y.id}')" class="min-h-[36px] py-1.5 rounded-lg bg-rose-600 text-white font-bold">✕ Tolak</button>
        </div>`}
      </div>`).join('')
    : `<div class="p-3 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">Antrean kuning kosong.</div>`;

  document.getElementById('kas-ledger-mobile').innerHTML = appState.ledger.map((tx) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5 text-xs">
      <div class="flex justify-between items-start gap-2">
        <div class="font-bold text-slate-900">${tx.desc}</div>
        <div class="font-extrabold shrink-0 ${tx.type === 'in' ? 'text-emerald-700' : 'text-rose-700'}">${tx.type === 'in' ? '+' : '-'}${formatRupiah(tx.amount)}</div>
      </div>
      <div class="flex justify-between items-center text-[11px] text-slate-500">
        <span>${tx.date} • ${tx.ref}</span>
        ${isReadOnly ? '' : `<button type="button" onclick="openCorrectionModal('${tx.id}')" class="text-blue-600 font-bold underline">Koreksi</button>`}
      </div>
    </div>`).join('');

  document.getElementById('kas-ledger-tbody').innerHTML = appState.ledger.map((tx) => `
    <tr>
      <td class="py-2.5 px-3"><div class="font-semibold text-slate-800">${tx.date}</div><div class="text-[11px] font-mono text-slate-400">${tx.ref}</div></td>
      <td class="py-2.5 px-3 font-medium text-slate-900">${tx.desc}</td>
      <td class="py-2.5 px-3 font-extrabold ${tx.type === 'in' ? 'text-emerald-700' : 'text-rose-700'}">${tx.type === 'in' ? '+' : '-'}${formatRupiah(tx.amount)}</td>
      <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">${tx.method}</span></td>
      <td class="py-2.5 px-3 text-right">${isReadOnly ? '<span class="text-slate-400">Read-Only</span>' : `<button type="button" onclick="openCorrectionModal('${tx.id}')" class="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 font-bold">Koreksi</button>`}</td>
    </tr>`).join('');

  calculateProRataFee();
}
