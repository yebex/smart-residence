import { appState, saveAppState } from '../../core/state.js';
import { formatTimeNow } from '../../utils/formatters.js';
import { showToast } from '../../core/ui.js';
import { renderPatrolList } from './patrol.js';

export function renderKaryawanView() {
  const activeStaff = appState.staff.filter((s) => s.active);
  const sel = document.getElementById('att-staff-select');
  if (sel) {
    sel.innerHTML = activeStaff.map((s) => `<option value="${s.id}">${s.name} — ${s.division} (${s.zone} • ${s.schedule})</option>`).join('');
  }

  document.getElementById('attendance-log-list').innerHTML = appState.attendanceLogs.map((log) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
      <div>
        <div class="font-bold text-slate-900">${log.staffName} <span class="text-slate-500 font-normal">(${log.division})</span></div>
        <div class="text-[11px] text-slate-500">${log.zone} • ${log.schedule}</div>
      </div>
      <div class="text-right">
        <div class="font-extrabold text-emerald-700">${log.time}</div>
        <div class="text-[10px] text-slate-500">${log.gps}</div>
      </div>
    </div>`).join('');

  renderPatrolList();
}

export function submitQRCheckIn() {
  const staffId = document.getElementById('att-staff-select')?.value;
  const stf = appState.staff.find((s) => s.id === staffId);
  if (!stf) return;
  appState.attendanceLogs.unshift({
    staffName: stf.name,
    division: stf.division,
    zone: stf.zone,
    schedule: stf.schedule,
    time: formatTimeNow(),
    gps: 'Valid (Radius 6m)'
  });
  saveAppState();
  renderKaryawanView();
  showToast(`Absensi QR ${stf.name} berhasil tercatat!`, 'success');
}
