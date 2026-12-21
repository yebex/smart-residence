import { appState, saveAppState } from '../../core/state.js';
import { maskNIK, formatTimeNow } from '../../utils/formatters.js';
import { normalizePlate } from '../../utils/validators.js';
import { showToast } from '../../core/ui.js';
import { renderParcelDesk } from './parcelDesk.js';

export function renderSatpamView() {
  const unitOptions = appState.residents.map((r) => `<option value="${r.unit}">Unit ${r.unit} (${r.name})</option>`).join('');
  const wiUnit = document.getElementById('wi-unit');
  const parcelUnit = document.getElementById('parcel-unit');
  if (wiUnit) wiUnit.innerHTML = unitOptions;
  if (parcelUnit) parcelUnit.innerHTML = unitOptions;

  const offToggle = document.getElementById('offline-mode-toggle');
  if (offToggle) offToggle.checked = appState.offlineMode;

  const pending = appState.guestPasses.filter((g) => !g.checkedIn);
  document.getElementById('satpam-pending-passes').innerHTML = pending.length
    ? pending.map((g) => `
      <div class="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between gap-2 text-xs">
        <div>
          <div class="font-bold text-slate-900">${g.guestName} → Unit ${g.unit}</div>
          <div class="text-[11px] font-mono text-blue-700">${g.code} • ${g.plate || 'Jalan Kaki'}</div>
        </div>
        <button type="button" onclick="checkInGuestPass('${g.id}')" class="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">Check-In</button>
      </div>`).join('')
    : `<div class="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">Tidak ada undangan QR menunggu.</div>`;

  document.getElementById('satpam-active-guests').innerHTML = appState.activeGuests.map((g) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs">
      <div>
        <div class="font-bold text-slate-900">${g.name} <span class="font-mono text-blue-700">(${g.plate})</span></div>
        <div class="text-[11px] text-slate-500">Unit ${g.unit} • NIK: ${g.nikMasked} • Masuk ${g.checkIn}</div>
      </div>
      <button type="button" onclick="checkoutGuest('${g.id}')" class="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold">Keluar</button>
    </div>`).join('');

  renderParcelDesk();
}

export function toggleOfflineMode(checked) {
  appState.offlineMode = checked;
  saveAppState();
  showToast(checked ? 'Mode Offline-First aktif: data disimpan lokal & siap sinkron otomatis.' : 'Koneksi online aktif: data tersinkron ke cloud.', 'info');
}

export function checkInGuestPass(id) {
  const gp = appState.guestPasses.find((x) => x.id === id);
  if (!gp) return;
  gp.checkedIn = true;
  appState.activeGuests.unshift({
    id: 'GST-' + Date.now().toString().slice(-3),
    name: gp.guestName,
    nikMasked: 'QR-VERIFIED',
    plate: gp.plate || '-',
    unit: gp.unit,
    checkIn: formatTimeNow()
  });
  saveAppState();
  renderSatpamView();
  showToast(`Tamu undangan ${gp.guestName} berhasil check-in!`, 'success');
}

export function submitWalkInGuest(e) {
  e.preventDefault();
  const name = document.getElementById('wi-name').value.trim();
  const nik = document.getElementById('wi-nik').value.trim();
  const plate = document.getElementById('wi-plate').value.trim().toUpperCase();
  const unit = document.getElementById('wi-unit').value;

  const bl = appState.blacklist.find((b) => normalizePlate(b.plate) === normalizePlate(plate));
  if (bl) {
    showToast(`🚨 PERINGATAN BLACKLIST (${bl.plate}): ${bl.reason}`, 'error');
    return;
  }

  appState.activeGuests.unshift({
    id: 'GST-' + Date.now().toString().slice(-3),
    name,
    nikMasked: maskNIK(nik),
    plate,
    unit,
    checkIn: formatTimeNow()
  });
  e.target.reset();
  saveAppState();
  renderSatpamView();
  showToast('Tamu walk-in dicatat dengan penyamaran NIK otomatis.', 'success');
}

export function checkoutGuest(id) {
  appState.activeGuests = appState.activeGuests.filter((g) => g.id !== id);
  saveAppState();
  renderSatpamView();
  showToast('Tamu tercatat keluar gerbang.', 'info');
}
