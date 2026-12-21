import { appState, saveAppState } from '../../core/state.js';
import { formatTimeNow } from '../../utils/formatters.js';
import { showToast } from '../../core/ui.js';

export function renderPatrolList() {
  const el = document.getElementById('patrol-checkpoints-list');
  if (!el) return;
  el.innerHTML = appState.patrolPoints.map((cp, idx) => `
    <div class="p-3 rounded-xl border ${cp.scannedAt ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-white'} flex items-center justify-between gap-2 text-xs">
      <div>
        <div class="font-bold text-slate-900">${cp.code} — ${cp.name}</div>
        <div class="text-[11px] ${cp.scannedAt ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">${cp.scannedAt ? `✓ Dipindai pukul ${cp.scannedAt}` : 'Belum dipindai'}</div>
      </div>
      ${cp.scannedAt ? '<span class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]">Selesai</span>' : `<button type="button" onclick="scanPatrolCheckpoint(${idx})" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold">Scan QR</button>`}
    </div>`).join('');
}

export function scanPatrolCheckpoint(idx) {
  appState.patrolPoints[idx].scannedAt = formatTimeNow();
  saveAppState();
  renderPatrolList();
  showToast(`Checkpoint ${appState.patrolPoints[idx].code} terverifikasi!`, 'success');
}

export function resetPatrolCheckpoints() {
  appState.patrolPoints.forEach((p) => { p.scannedAt = null; });
  saveAppState();
  renderPatrolList();
  showToast('Rute patroli ronda direset untuk sif berikutnya.', 'info');
}
