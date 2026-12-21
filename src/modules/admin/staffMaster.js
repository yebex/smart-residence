import { appState, saveAppState } from '../../core/state.js';
import { openModal, closeModal, recordAudit, showToast } from '../../core/ui.js';

export function renderStaffAdmin() {
  const mob = document.getElementById('admin-staff-mobile');
  const tbody = document.getElementById('admin-staff-tbody');
  if (mob) {
    mob.innerHTML = appState.staff.map((s) => `
      <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
        <div class="flex justify-between items-start">
          <div><div class="font-bold text-slate-900">${s.name} (${s.id})</div><div class="text-[11px] text-slate-600">${s.division} • ${s.zone}</div></div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${s.active ? 'Aktif' : 'Dicabut'}</span>
        </div>
        <div class="flex justify-between items-center pt-1">
          <span class="text-[11px] text-slate-500">${s.schedule}</span>
          <div class="flex gap-1.5">
            <button type="button" onclick="openEditStaffModal('${s.id}')" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold">Edit</button>
            <button type="button" onclick="toggleStaffStatus('${s.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold">${s.active ? 'Cabut' : 'Aktifkan'}</button>
          </div>
        </div>
      </div>`).join('');
  }
  if (tbody) {
    tbody.innerHTML = appState.staff.map((s) => `
      <tr>
        <td class="py-3 px-4"><div class="font-bold text-slate-900">${s.name}</div><div class="text-[11px] font-mono text-slate-500">${s.id}</div></td>
        <td class="py-3 px-4 font-semibold">${s.division}</td>
        <td class="py-3 px-4">${s.zone}</td>
        <td class="py-3 px-4">${s.schedule}</td>
        <td class="py-3 px-4"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${s.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${s.active ? 'Aktif' : 'Dicabut'}</span></td>
        <td class="py-3 px-4 text-right space-x-1.5">
          <button type="button" onclick="openEditStaffModal('${s.id}')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 font-bold">Edit</button>
          <button type="button" onclick="toggleStaffStatus('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold">${s.active ? 'Cabut Akses' : 'Aktifkan'}</button>
        </td>
      </tr>`).join('');
  }
}

export function openAddStaffModal() {
  openModal('Tambah Karyawan Lapangan Baru', `
    <form onsubmit="saveNewStaff(event)" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Nama Lengkap Petugas *</label><input type="text" id="stf-name" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <div class="flex justify-between mb-1"><label class="font-bold">Divisi *</label><button type="button" onclick="openManageStaffDropdownsModal('divisions')" class="text-blue-600 font-bold">✎ Edit</button></div>
          <select id="stf-div" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.divisions.map((d) => `<option value="${d}">${d}</option>`).join('')}</select>
        </div>
        <div>
          <div class="flex justify-between mb-1"><label class="font-bold">Zona *</label><button type="button" onclick="openManageStaffDropdownsModal('zones')" class="text-blue-600 font-bold">✎ Edit</button></div>
          <select id="stf-zone" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.zones.map((z) => `<option value="${z}">${z}</option>`).join('')}</select>
        </div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><label class="font-bold">Jadwal Sif Tetap *</label><button type="button" onclick="openManageStaffDropdownsModal('schedules')" class="text-blue-600 font-bold">✎ Edit</button></div>
        <select id="stf-sched" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.schedules.map((s) => `<option value="${s}">${s}</option>`).join('')}</select>
      </div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Simpan Karyawan</button>
    </form>
  `);
}

export function saveNewStaff(e) {
  e.preventDefault();
  const name = document.getElementById('stf-name').value.trim();
  appState.staff.unshift({
    id: 'STF-' + Date.now().toString().slice(-3),
    name,
    division: document.getElementById('stf-div').value,
    zone: document.getElementById('stf-zone').value,
    schedule: document.getElementById('stf-sched').value,
    active: true
  });
  recordAudit(`Menambahkan karyawan lapangan baru: ${name}`);
  closeModal();
  saveAppState();
  renderStaffAdmin();
  showToast(`Karyawan ${name} berhasil ditambahkan!`, 'success');
}

export function openEditStaffModal(id) {
  const s = appState.staff.find((x) => x.id === id);
  if (!s) return;
  openModal(`Edit Karyawan (${s.id})`, `
    <form onsubmit="saveEditStaff(event, '${s.id}')" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Nama Lengkap *</label><input type="text" id="estf-name" required value="${s.name}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Divisi *</label><select id="estf-div" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.divisions.map((d) => `<option value="${d}" ${d===s.division?'selected':''}>${d}</option>`).join('')}</select></div>
        <div><label class="block font-bold mb-1">Zona *</label><select id="estf-zone" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.zones.map((z) => `<option value="${z}" ${z===s.zone?'selected':''}>${z}</option>`).join('')}</select></div>
      </div>
      <div><label class="block font-bold mb-1">Jadwal Sif *</label><select id="estf-sched" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.schedules.map((sc) => `<option value="${sc}" ${sc===s.schedule?'selected':''}>${sc}</option>`).join('')}</select></div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Simpan Perubahan Karyawan</button>
    </form>
  `);
}

export function saveEditStaff(e, id) {
  e.preventDefault();
  const s = appState.staff.find((x) => x.id === id);
  if (!s) return;
  s.name = document.getElementById('estf-name').value.trim();
  s.division = document.getElementById('estf-div').value;
  s.zone = document.getElementById('estf-zone').value;
  s.schedule = document.getElementById('estf-sched').value;
  recordAudit(`Memperbarui data karyawan ${s.name} (${s.id})`);
  closeModal();
  saveAppState();
  renderStaffAdmin();
  showToast('Data karyawan berhasil diperbarui!', 'success');
}

export function toggleStaffStatus(id) {
  const s = appState.staff.find((x) => x.id === id);
  if (!s) return;
  s.active = !s.active;
  recordAudit(`${s.active ? 'Mengaktifkan kembali' : 'Mencabut akses'} karyawan ${s.name}`);
  saveAppState();
  renderStaffAdmin();
  showToast(`Akses ${s.name} ${s.active ? 'diaktifkan' : 'dicabut'}.`, 'warning');
}

export function openManageStaffDropdownsModal(tab) {
  const list = tab === 'zones' ? appState.zones : (tab === 'schedules' ? appState.schedules : appState.divisions);
  openModal('Kelola Master Dropdown Karyawan', `
    <div class="space-y-3 text-xs">
      <div class="flex gap-1.5">
        <button type="button" onclick="openManageStaffDropdownsModal('divisions')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='divisions'?'bg-blue-600 text-white':'bg-slate-100'}">Divisi</button>
        <button type="button" onclick="openManageStaffDropdownsModal('zones')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='zones'?'bg-blue-600 text-white':'bg-slate-100'}">Zona</button>
        <button type="button" onclick="openManageStaffDropdownsModal('schedules')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='schedules'?'bg-blue-600 text-white':'bg-slate-100'}">Jadwal Sif</button>
      </div>
      <form onsubmit="addStaffDropdownItem(event, '${tab}')" class="flex gap-2">
        <input type="text" id="new-stf-opt" required placeholder="Tambah opsi baru..." class="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300">
        <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">+ Tambah</button>
      </form>
      <div class="space-y-1.5 max-h-60 overflow-y-auto">
        ${list.map((val, idx) => `
          <div class="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <span class="font-semibold">${val}</span>
            <div class="flex gap-1.5">
              <button type="button" onclick="editStaffDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-slate-100 font-bold">Edit</button>
              ${list.length > 1 ? `<button type="button" onclick="deleteStaffDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-bold">Hapus</button>` : ''}
            </div>
          </div>`).join('')}
      </div>
    </div>
  `);
}

export function addStaffDropdownItem(e, type) {
  e.preventDefault();
  const val = document.getElementById('new-stf-opt').value.trim();
  if (!val) return;
  if (type === 'divisions') appState.divisions.push(val);
  if (type === 'zones') appState.zones.push(val);
  if (type === 'schedules') appState.schedules.push(val);
  saveAppState();
  openManageStaffDropdownsModal(type);
}

export function editStaffDropdownItem(type, idx) {
  const arr = type === 'zones' ? appState.zones : (type === 'schedules' ? appState.schedules : appState.divisions);
  const oldVal = arr[idx];
  const nextVal = prompt('Ubah opsi karyawan:', oldVal);
  if (!nextVal || !nextVal.trim()) return;
  const clean = nextVal.trim();
  arr[idx] = clean;
  appState.staff.forEach((s) => {
    if (type === 'divisions' && s.division === oldVal) s.division = clean;
    if (type === 'zones' && s.zone === oldVal) s.zone = clean;
    if (type === 'schedules' && s.schedule === oldVal) s.schedule = clean;
  });
  saveAppState();
  renderStaffAdmin();
  openManageStaffDropdownsModal(type);
}

export function deleteStaffDropdownItem(type, idx) {
  if (type === 'divisions') appState.divisions.splice(idx, 1);
  if (type === 'zones') appState.zones.splice(idx, 1);
  if (type === 'schedules') appState.schedules.splice(idx, 1);
  saveAppState();
  openManageStaffDropdownsModal(type);
}
