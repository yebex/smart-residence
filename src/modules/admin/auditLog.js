import { appState, saveAppState } from '../../core/state.js';
import { recordAudit, showToast } from '../../core/ui.js';

export function renderAuditAndBlacklist() {
  const bl = document.getElementById('admin-blacklist-list');
  const al = document.getElementById('admin-audit-list');
  if (bl) {
    bl.innerHTML = appState.blacklist.map((b) => `
      <div class="p-2.5 rounded-xl border border-rose-200 bg-rose-50 flex items-center justify-between text-xs">
        <div><span class="font-mono font-extrabold text-rose-800">${b.plate}</span> — <span class="text-slate-700">${b.reason}</span></div>
        <button type="button" onclick="removeBlacklistPlate('${b.plate}')" class="text-rose-700 font-bold underline">Hapus</button>
      </div>`).join('');
  }
  if (al) {
    al.innerHTML = appState.auditLogs.map((a) => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <div class="font-semibold text-slate-900">${a.action}</div>
        <div class="text-[11px] text-slate-500">${a.actor} • ${a.time}</div>
      </div>`).join('');
  }
}

export function addBlacklistPlate(e) {
  e.preventDefault();
  const plate = document.getElementById('bl-plate').value.trim().toUpperCase();
  const reason = document.getElementById('bl-reason').value.trim();
  appState.blacklist.unshift({ plate, reason });
  recordAudit(`Memblokir pelat nomor kendaraan: ${plate}`);
  e.target.reset();
  saveAppState();
  renderAuditAndBlacklist();
  showToast(`Pelat ${plate} ditambahkan ke Blacklist.`, 'warning');
}

export function removeBlacklistPlate(plate) {
  appState.blacklist = appState.blacklist.filter((b) => b.plate !== plate);
  saveAppState();
  renderAuditAndBlacklist();
  showToast(`Pelat ${plate} dihapus dari Blacklist.`, 'info');
}

export function createNewPoll(e) {
  e.preventDefault();
  const question = document.getElementById('poll-question').value.trim();
  const opt1 = document.getElementById('poll-opt1').value.trim();
  const opt2 = document.getElementById('poll-opt2').value.trim();
  appState.polls.unshift({ id: 'POL-' + Date.now().toString().slice(-3), question, options: [opt1, opt2], votes: [0, 0], votedUnits: [] });
  recordAudit(`Menerbitkan E-Voting baru: ${question}`);
  e.target.reset();
  saveAppState();
  showToast('Sesi E-Voting baru diterbitkan ke Portal Warga!', 'success');
}
