import { appState, saveAppState } from '../../core/state.js';
import { formatTimeNow } from '../../utils/formatters.js';
import { showToast } from '../../core/ui.js';

export function renderParcelDesk() {
  const el = document.getElementById('satpam-parcels-list');
  if (!el) return;
  el.innerHTML = appState.parcels.filter((p) => !p.pickedUp).map((p) => `
    <div class="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
      <div><div class="font-bold">Unit ${p.unit} • ${p.courier}</div><div class="text-[11px] text-slate-500">PIN: <b>${p.pin}</b></div></div>
      <button type="button" onclick="pickupCourierParcel('${p.id}')" class="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Serahkan</button>
    </div>`).join('');
}

export function receiveCourierParcel(e) {
  e.preventDefault();
  const unit = document.getElementById('parcel-unit').value;
  const courier = document.getElementById('parcel-courier').value.trim();
  const pin = String(Math.floor(1000 + Math.random() * 9000));
  appState.parcels.unshift({
    id: 'PKT-' + Date.now().toString().slice(-3),
    unit,
    courier,
    pin,
    time: formatTimeNow(),
    pickedUp: false
  });
  e.target.reset();
  saveAppState();
  renderParcelDesk();
  showToast(`Paket Unit ${unit} disimpan. PIN Ambil: ${pin}`, 'success');
}

export function pickupCourierParcel(id) {
  const p = appState.parcels.find((x) => x.id === id);
  if (p) p.pickedUp = true;
  saveAppState();
  renderParcelDesk();
  showToast('Paket telah diserahkan ke penghuni.', 'success');
}
