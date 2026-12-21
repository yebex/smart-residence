import { appState, saveAppState } from '../../core/state.js';
import { formatRupiah } from '../../utils/formatters.js';
import { openModal, closeModal, recordAudit, showToast } from '../../core/ui.js';

let tempUploadedKTP = '';
let tempUploadedKK = '';

export function setTempUpload(type, fileName) {
  if (type === 'ktp') tempUploadedKTP = fileName || '';
  if (type === 'kk') tempUploadedKK = fileName || '';
}

export function renderResidentsAdmin() {
  const mob = document.getElementById('admin-residents-mobile');
  const tbody = document.getElementById('admin-residents-tbody');
  if (mob) {
    mob.innerHTML = appState.residents.map((r) => `
      <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
        <div class="flex justify-between items-start">
          <div><div class="font-bold text-slate-900">${r.unit} (${r.block}) — ${r.name}</div><div class="text-[11px] text-slate-500">${r.occupancy} • Kode Unik: <b class="text-blue-700">${r.uniqueCode}</b></div></div>
          <button type="button" onclick="openEditResidentModal('${r.unit}')" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold">Edit</button>
        </div>
        <div class="text-[11px] text-slate-700">IPKL: <b>${formatRupiah(r.ipkl)}</b> + IPL: <b>${formatRupiah(r.ipl)}</b></div>
      </div>`).join('');
  }
  if (tbody) {
    tbody.innerHTML = appState.residents.map((r) => `
      <tr>
        <td class="py-3 px-4"><div class="font-bold text-slate-900">${r.unit}</div><div class="text-[11px] text-slate-500">${r.block}</div></td>
        <td class="py-3 px-4"><div class="font-bold text-slate-900">${r.name}</div><div class="text-[11px] font-mono text-slate-500">NIK: ${r.nik}</div></td>
        <td class="py-3 px-4 text-[11px]"><div class="text-emerald-700 font-semibold">KTP: ${r.ktpFile || '-'}</div><div class="text-blue-700 font-semibold">KK: ${r.kkFile || '-'}</div></td>
        <td class="py-3 px-4"><div>IPKL: <b>${formatRupiah(r.ipkl)}</b></div><div>IPL: <b>${formatRupiah(r.ipl)}</b></div></td>
        <td class="py-3 px-4 font-mono font-extrabold text-blue-700">${r.uniqueCode}</td>
        <td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 font-semibold">${r.occupancy}</span></td>
        <td class="py-3 px-4 text-right"><button type="button" onclick="openEditResidentModal('${r.unit}')" class="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 font-bold">Edit</button></td>
      </tr>`).join('');
  }
}

export function generateUnique3DigitCode() {
  const used = new Set(appState.residents.map((r) => Number(r.uniqueCode)));
  let code = 101;
  for (let i = 0; i < 900; i++) {
    const candidate = Math.floor(101 + Math.random() * 898);
    if (!used.has(candidate)) { code = candidate; break; }
  }
  return code;
}

export function openAddResidentModal() {
  tempUploadedKTP = '';
  tempUploadedKK = '';
  const randCode = generateUnique3DigitCode();
  openModal('Tambah Unit Warga Baru', `
    <form onsubmit="saveNewResident(event)" class="space-y-3 text-xs">
      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <div class="flex justify-between mb-1"><label class="font-bold">Blok Rumah *</label><button type="button" onclick="openManageResidentDropdownsModal('blocks')" class="text-blue-600 font-bold">✎ Edit Blok</button></div>
          <select id="res-block" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.blocks.map((b) => `<option value="${b}">${b}</option>`).join('')}</select>
        </div>
        <div><label class="block font-bold mb-1">Nomor Unit *</label><input type="text" id="res-unit" required placeholder="C-01" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 uppercase"></div>
      </div>
      <div><label class="block font-bold mb-1">Nama Kepala Keluarga / Penghuni *</label><input type="text" id="res-name" required placeholder="Contoh: Yoga Pratama" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">NIK KTP (16 Digit) *</label><input type="text" id="res-nik" required maxlength="16" placeholder="367101..." class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
        <div>
          <div class="flex justify-between mb-1"><label class="font-bold">Status Hunian *</label><button type="button" onclick="openManageResidentDropdownsModal('occupancies')" class="text-blue-600 font-bold">✎ Edit</button></div>
          <select id="res-occ" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.occupancies.map((o) => `<option value="${o}">${o}</option>`).join('')}</select>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div><label class="block font-bold mb-1">Biaya IPKL *</label><input type="number" id="res-ipkl" required value="150000" class="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-300 font-mono"></div>
        <div><label class="block font-bold mb-1">Biaya IPL *</label><input type="number" id="res-ipl" required value="100000" class="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-300 font-mono"></div>
        <div>
          <label class="block font-bold mb-1">Kode Unik *</label>
          <div class="flex gap-1">
            <input type="number" id="res-code" required readonly value="${randCode}" class="w-full min-h-[44px] px-2 py-2 rounded-xl border border-slate-300 bg-slate-50 font-mono font-bold text-center">
            <button type="button" onclick="document.getElementById('res-code').value=generateUnique3DigitCode()" class="px-2 rounded-xl bg-slate-200 font-bold" title="Acak ulang">↻</button>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Upload KTP *</label><input type="file" accept="image/*,.pdf" onchange="setTempUpload('ktp', this.files[0]?.name)" class="w-full text-[11px]"></div>
        <div><label class="block font-bold mb-1">Upload KK (Opsional)</label><input type="file" accept="image/*,.pdf" onchange="setTempUpload('kk', this.files[0]?.name)" class="w-full text-[11px]"></div>
      </div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Simpan Unit Warga</button>
    </form>
  `);
}

export function saveNewResident(e) {
  e.preventDefault();
  const unit = document.getElementById('res-unit').value.trim().toUpperCase();
  if (appState.residents.some((r) => r.unit === unit)) {
    showToast(`Nomor unit ${unit} sudah terdaftar!`, 'error');
    return;
  }
  if (!tempUploadedKTP && !tempUploadedKK) {
    showToast('Wajib mengunggah minimal dokumen KTP atau Kartu Keluarga (KK)!', 'error');
    return;
  }
  appState.residents.unshift({
    unit,
    block: document.getElementById('res-block').value,
    name: document.getElementById('res-name').value.trim(),
    nik: document.getElementById('res-nik').value.trim(),
    occupancy: document.getElementById('res-occ').value,
    ipkl: Number(document.getElementById('res-ipkl').value),
    ipl: Number(document.getElementById('res-ipl').value),
    uniqueCode: Number(document.getElementById('res-code').value),
    paid: false,
    ktpFile: tempUploadedKTP || 'ktp_terlampir.jpg',
    kkFile: tempUploadedKK || '-'
  });
  recordAudit(`Menambahkan unit warga baru: ${unit}`);
  closeModal();
  saveAppState();
  renderResidentsAdmin();
  showToast(`Unit ${unit} berhasil ditambahkan!`, 'success');
}

export function openEditResidentModal(unit) {
  const r = appState.residents.find((x) => x.unit === unit);
  if (!r) return;
  openModal(`Edit Unit Warga (${r.unit})`, `
    <form onsubmit="saveEditResident(event, '${r.unit}')" class="space-y-3 text-xs">
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Blok Rumah *</label><select id="eres-block" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.blocks.map((b) => `<option value="${b}" ${b===r.block?'selected':''}>${b}</option>`).join('')}</select></div>
        <div><label class="block font-bold mb-1">Nomor Unit *</label><input type="text" id="eres-unit" required value="${r.unit}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 uppercase"></div>
      </div>
      <div><label class="block font-bold mb-1">Nama Penghuni *</label><input type="text" id="eres-name" required value="${r.name}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">NIK KTP *</label><input type="text" id="eres-nik" required maxlength="16" value="${r.nik}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
        <div><label class="block font-bold mb-1">Status Hunian *</label><select id="eres-occ" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.occupancies.map((o) => `<option value="${o}" ${o===r.occupancy?'selected':''}>${o}</option>`).join('')}</select></div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Biaya IPKL *</label><input type="number" id="eres-ipkl" required value="${r.ipkl}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
        <div><label class="block font-bold mb-1">Biaya IPL *</label><input type="number" id="eres-ipl" required value="${r.ipl}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      </div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Simpan Perubahan Unit</button>
    </form>
  `);
}

export function saveEditResident(e, oldUnit) {
  e.preventDefault();
  const r = appState.residents.find((x) => x.unit === oldUnit);
  if (!r) return;
  r.block = document.getElementById('eres-block').value;
  r.unit = document.getElementById('eres-unit').value.trim().toUpperCase();
  r.name = document.getElementById('eres-name').value.trim();
  r.nik = document.getElementById('eres-nik').value.trim();
  r.occupancy = document.getElementById('eres-occ').value;
  r.ipkl = Number(document.getElementById('eres-ipkl').value);
  r.ipl = Number(document.getElementById('eres-ipl').value);
  recordAudit(`Memperbarui data unit warga ${r.unit}`);
  closeModal();
  saveAppState();
  renderResidentsAdmin();
  showToast(`Data Unit ${r.unit} diperbarui!`, 'success');
}

export function openManageResidentDropdownsModal(tab) {
  const list = tab === 'occupancies' ? appState.occupancies : appState.blocks;
  openModal(`Kelola Master Dropdown Warga (${tab === 'occupancies' ? 'Status Hunian' : 'Blok Rumah'})`, `
    <div class="space-y-3 text-xs">
      <div class="flex gap-1.5">
        <button type="button" onclick="openManageResidentDropdownsModal('blocks')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='blocks'?'bg-blue-600 text-white':'bg-slate-100'}">Blok Rumah</button>
        <button type="button" onclick="openManageResidentDropdownsModal('occupancies')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='occupancies'?'bg-blue-600 text-white':'bg-slate-100'}">Status Hunian</button>
      </div>
      <form onsubmit="addResidentDropdownItem(event, '${tab}')" class="flex gap-2">
        <input type="text" id="new-res-opt" required placeholder="Tambah opsi baru..." class="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300">
        <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">+ Tambah</button>
      </form>
      <div class="space-y-1.5 max-h-60 overflow-y-auto">
        ${list.map((val, idx) => `
          <div class="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <span class="font-semibold">${val}</span>
            <div class="flex gap-1.5">
              <button type="button" onclick="editResidentDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-slate-100 font-bold">Edit</button>
              ${list.length > 1 ? `<button type="button" onclick="deleteResidentDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-bold">Hapus</button>` : ''}
            </div>
          </div>`).join('')}
      </div>
    </div>
  `);
}

export function addResidentDropdownItem(e, type) {
  e.preventDefault();
  const val = document.getElementById('new-res-opt').value.trim();
  if (!val) return;
  if (type === 'blocks') appState.blocks.push(val);
  else appState.occupancies.push(val);
  saveAppState();
  openManageResidentDropdownsModal(type);
}

export function editResidentDropdownItem(type, idx) {
  const arr = type === 'blocks' ? appState.blocks : appState.occupancies;
  const oldVal = arr[idx];
  const nextVal = prompt('Ubah nama opsi:', oldVal);
  if (!nextVal || !nextVal.trim()) return;
  const clean = nextVal.trim();
  arr[idx] = clean;
  appState.residents.forEach((r) => {
    if (type === 'blocks' && r.block === oldVal) r.block = clean;
    if (type === 'occupancies' && r.occupancy === oldVal) r.occupancy = clean;
  });
  saveAppState();
  renderResidentsAdmin();
  openManageResidentDropdownsModal(type);
}

export function deleteResidentDropdownItem(type, idx) {
  if (type === 'blocks') appState.blocks.splice(idx, 1);
  else appState.occupancies.splice(idx, 1);
  saveAppState();
  openManageResidentDropdownsModal(type);
}
